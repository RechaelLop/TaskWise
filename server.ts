import express from 'express';
import cors from 'cors';
import { db } from "./db/index.js";
import { todosTable } from "./db/schema.js";
import { ilike, eq } from 'drizzle-orm';
import OpenAI from "openai";
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

app.use(cors());
app.use(express.json());

// Type definitions
interface Todo {
    id: number;
    todo: string;
    created_at: string;
    updated_at: string;
}

// CRUD Functions
async function getAllTodos(): Promise<Todo[]> {
    return await db.select().from(todosTable);
}

async function createTodo(todo: string): Promise<number> {
    const [result] = await db.insert(todosTable).values({
        todo,
    }).returning({ id: todosTable.id });
    return result.id;
}

async function deleteTodo(id: number): Promise<void> {
    await db.delete(todosTable).where(eq(todosTable.id, id));
}

async function searchTodo(search: string): Promise<Todo[]> {
    return await db.select().from(todosTable).where(ilike(todosTable.todo, `%${search}%`));
}

const tools = {
    getAllTodos,
    createTodo,
    deleteTodoById: deleteTodo,
    searchTodo,
};

// System prompt (same as before but as TypeScript template literal)
const SYSTEM_PROMPT = `
You are an AI To-Do List Assistant with START, PLAN, ACTION, Observation and OutputState.
Wait for the user prompt and first PLAN using available tools.
After planning, take the action with appropriate tools and wait for observation based on Action.
Once you get the observation, Return the AI response based on START prompt observations.

You can manage tasks by adding, viewing, updating, and deleting them. 
You must strictly follow the JSON output format.

Todo DB Schema:
id: Int and Primary Key
todo: String
created_at: Date Time
updated_at: Date Time

Available Tools:
    - getAllTodos(): Returns all the Todos from the Database
    - createTodo(todo: string): Creates a new Todo in the DB and takes Todo as a string and returns the ID of created Todo
    - deleteTodoById(id: string): Deletes the Todo by ID given in the DB
    - searchTodo(query: string): Searches for all Todos matching the query string using ilike operator

Example:
START
{"type": "user", "user": "Add a task for shopping groceries."}
{"type": "plan", "plan": "I will try to get more context on what user needs to shop."}
{"type": "output", "output": "Can you tell me what all items you want to shop for?"}
{"type": "user", "user": "I want to shop for milk, bread, and sugar."}
{"type": "action", "function": "createTodo", "input": "Shopping for milk, bread, and sugar."}
{"type": "observation", "observation": "2"}
{"type": "output", "output": "Your Todo has been added successfully!"}
`;

// AI Agent function
async function runAIAgent(messages: any[]): Promise<string> {
    while (true) {
        const chat = await client.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: messages,
            response_format: { type: 'json_object' },
        });
        
        const result = chat.choices[0].message.content;
        if (!result) throw new Error('No response from AI');
        
        messages.push({ role: 'assistant', content: result });
        
        const action = JSON.parse(result);
        
        if (action.type === 'output') {
            return action.output;
        } else if (action.type === 'action') {
            const fn = tools[action.function as keyof typeof tools];
            if (!fn) throw new Error('Invalid Tool Call');
            const observation = await fn(action.input);
            
            messages.push({
                role: 'developer',
                content: JSON.stringify({ type: 'observation', observation }),
            });
        }
    }
}

// API Routes
app.get('/api/todos', async (req, res) => {
    try {
        const todos = await getAllTodos();
        res.json(todos);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch todos' });
    }
});

app.post('/api/todos', async (req, res) => {
    try {
        const { todo } = req.body;
        if (!todo || typeof todo !== 'string') {
            return res.status(400).json({ error: 'Todo is required and must be a string' });
        }
        const id = await createTodo(todo);
        res.json({ id });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create todo' });
    }
});

app.delete('/api/todos/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        await deleteTodo(id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete todo' });
    }
});

app.post('/api/chat', async (req, res) => {
    try {
        const { message, history } = req.body;
        
        if (!message || typeof message !== 'string') {
            return res.status(400).json({ error: 'Message is required' });
        }
        
        const messages = [
            { role: 'system', content: SYSTEM_PROMPT },
            ...(history || []),
            { role: 'user', content: JSON.stringify({ type: 'user', user: message }) }
        ];
        
        const response = await runAIAgent(messages);
        res.json({ response });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Failed to process chat message' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});