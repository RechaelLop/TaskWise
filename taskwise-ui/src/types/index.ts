// Task type matching your database schema
export interface Task {
    id: number;
    todo: string;
    priority?: 'High' | 'Medium' | 'Low';
    completed?: boolean;
    created_at: string;
    updated_at: string;
}

// AI Chat message types
export interface ChatMessage {
    type: 'user' | 'assistant' | 'system' | 'developer';
    content: string;
    user?: string;  // For user messages
    output?: string; // For assistant messages
    observation?: string; // For developer messages
}

// API Response types
export interface CreateTaskResponse {
    id: number;
}

export interface AIChatResponse {
    response: string;
}

// UI State types
export interface TaskState {
    tasks: Task[];
    loading: boolean;
    error: string | null;
}

export interface ChatState {
    messages: ChatMessage[];
    isLoading: boolean;
    error: string | null;
}