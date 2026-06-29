// NEW index.js (Web API version)
import express from 'express';
import { db } from "./db/index.js";
import { todosTable } from "./db/schema.js";
import { ilike, eq } from 'drizzle-orm';
import OpenAI from "openai";
import cors from 'cors';

const app = express();
const client = new OpenAI();
app.use(express.json());
app.use(cors());

// Keep your existing CRUD functions
async function getAllTodos() { /* ... unchanged ... */ }
async function createTodo(todo) { /* ... unchanged ... */ }
async function deleteTodo(id) { /* ... unchanged ... */ }
async function searchTodo(search) { /* ... unchanged ... */ }

const tools = { getAllTodos, createTodo, deleteTodoById: deleteTodo, searchTodo };

// NEW: API endpoint for AI chat
app.post('/api/chat', async (req, res) => {
    const { message, history } = req.body;
    
    // Build messages with your system prompt
    const messages = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...history, // Previous conversation history
        { role: 'user', content: JSON.stringify({ type: 'user', user: message }) }
    ];
    
    try {
        // Run your AI agent logic
        const response = await runAIAgent(messages);
        res.json({ response });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// NEW: API endpoints for direct CRUD (for UI)
app.get('/api/todos', async (req, res) => {
    const todos = await getAllTodos();
    res.json(todos);
});

app.post('/api/todos', async (req, res) => {
    const { todo } = req.body;
    const id = await createTodo(todo);
    res.json({ id });
});

app.delete('/api/todos/:id', async (req, res) => {
    await deleteTodo(req.params.id);
    res.json({ success: true });
});

// Start server
app.listen(3000, () => {
    console.log('🚀 Server running on http://localhost:3000');
});