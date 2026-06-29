import React, { useState } from 'react';

interface TaskFormProps {
    onSubmit: (todo: string) => void;
    isLoading: boolean;
}

export const TaskForm: React.FC<TaskFormProps> = ({ onSubmit, isLoading }) => {
    const [todo, setTodo] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (todo.trim()) {
            onSubmit(todo.trim());
            setTodo('');
        }
    };

    return (
        <form className="task-form" onSubmit={handleSubmit}>
            <input
                type="text"
                value={todo}
                onChange={(e) => setTodo(e.target.value)}
                placeholder="Add a new task..."
                disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !todo.trim()}>
                {isLoading ? 'Adding...' : 'Add Task'}
            </button>
        </form>
    );
};