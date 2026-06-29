import React from 'react';
import { Task } from '../types';
import { TaskItem } from './TaskItem';

interface TaskListProps {
    tasks: Task[];
    onDelete: (id: number) => void;
    loading: boolean;
    error: string | null;
}

export const TaskList: React.FC<TaskListProps> = ({ tasks, onDelete, loading, error }) => {
    if (loading) {
        return <div className="loading">Loading tasks...</div>;
    }

    if (error) {
        return <div className="error">{error}</div>;
    }

    if (tasks.length === 0) {
        return <div className="empty-state">No tasks yet. Add your first task!</div>;
    }

    return (
        <div className="task-list">
            {tasks.map((task) => (
                <TaskItem key={task.id} task={task} onDelete={onDelete} />
            ))}
        </div>
    );
};