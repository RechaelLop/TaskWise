// src/api/client.ts - Fixed version
import axios from 'axios';
import { Task, ChatMessage } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

class ApiClient {
    private client;

    constructor() {
        this.client = axios.create({
            baseURL: API_BASE_URL,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.client.interceptors.response.use(
            (response: any) => response,
            (error: any) => {
                console.error('API Error:', error.message);
                return Promise.reject(error);
            }
        );
    }

    async getTasks(): Promise<Task[]> {
        const response = await this.client.get('/todos');
        return response.data;
    }

    async createTask(todo: string): Promise<number> {
        const response = await this.client.post('/todos', { todo });
        return response.data.id;
    }

    async deleteTask(id: number): Promise<void> {
        await this.client.delete(`/todos/${id}`);
    }

    async sendChatMessage(message: string, history: ChatMessage[]): Promise<string> {
        const response = await this.client.post('/chat', { message, history });
        return response.data.response;
    }
}

export const apiClient = new ApiClient();