import React from 'react';
import { Task } from '../types';

interface TaskItemProps {
    task: Task;
    onDelete: (id: number) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onDelete }) => {
    const priorityColors = {
        High: '#ff4444',
        Medium: '#ffaa00',
        Low: '#44bb44',
    };

    return (
        <div className="task-item" style={{ borderLeft: `4px solid ${priorityColors[task.priority || 'Low']}` }}>
            <div className="task-content">
                <h3>{task.todo}</h3>
                <div className="task-meta">
                    <span className={`priority priority-${task.priority?.toLowerCase() || 'low'}`}>
                        {task.priority || 'Low'}
                    </span>
                    <span className="date">
                        {new Date(task.created_at).toLocaleDateString()}
                    </span>
                </div>
            </div>
            <button 
                className="delete-btn"
                onClick={() => onDelete(task.id)}
                aria-label="Delete task"
            >
                Delete
            </button>
        </div>
    );
};