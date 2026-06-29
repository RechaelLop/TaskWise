import { useState, useEffect, useCallback } from 'react';
import { Task, TaskState } from '../types';
import { apiClient } from '../api/client';

export function useTasks() {
    const [state, setState] = useState<TaskState>({
        tasks: [],
        loading: false,
        error: null,
    });

    // Load all tasks
    const loadTasks = useCallback(async () => {
        setState(prev => ({ ...prev, loading: true, error: null }));
        try {
            const tasks = await apiClient.getTasks();
            setState({ tasks, loading: false, error: null });
        } catch (error) {
            setState(prev => ({
                ...prev,
                loading: false,
                error: 'Failed to load tasks',
            }));
        }
    }, []);

    // Create a new task
    const createTask = useCallback(async (todo: string) => {
        setState(prev => ({ ...prev, loading: true, error: null }));
        try {
            await apiClient.createTask(todo);
            await loadTasks(); // Refresh the list
        } catch (error) {
            setState(prev => ({
                ...prev,
                loading: false,
                error: 'Failed to create task',
            }));
        }
    }, [loadTasks]);

    // Delete a task
    const deleteTask = useCallback(async (id: number) => {
        setState(prev => ({ ...prev, loading: true, error: null }));
        try {
            await apiClient.deleteTask(id);
            await loadTasks(); // Refresh the list
        } catch (error) {
            setState(prev => ({
                ...prev,
                loading: false,
                error: 'Failed to delete task',
            }));
        }
    }, [loadTasks]);

    // Load tasks on mount
    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    return {
        tasks: state.tasks,
        loading: state.loading,
        error: state.error,
        createTask,
        deleteTask,
        refreshTasks: loadTasks,
    };
}