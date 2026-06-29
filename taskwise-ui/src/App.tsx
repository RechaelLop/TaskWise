import React from 'react';
import { useTasks } from './hooks/useTasks';
import { useAIChat } from './hooks/useAIChat';
import { TaskList } from './components/TaskList';
import { TaskForm } from './components/TaskForm';
import { AIChat } from './components/AIChat';
import './App.css';

function App() {
    const { tasks, loading, error, createTask, deleteTask, refreshTasks } = useTasks();
    const { messages, isLoading: chatLoading, error: chatError, sendMessage } = useAIChat();

    return (
        <div className="App">
            <header className="app-header">
                <h1>📋 TaskWise</h1>
                <p>Your AI-Powered To-Do Assistant</p>
            </header>

            <div className="app-container">
                <div className="main-content">
                    <section className="task-section">
                        <h2>Your Tasks</h2>
                        <TaskForm onSubmit={createTask} isLoading={loading} />
                        <TaskList 
                            tasks={tasks} 
                            onDelete={deleteTask}
                            loading={loading}
                            error={error}
                        />
                        <button className="refresh-btn" onClick={refreshTasks}>
                            🔄 Refresh
                        </button>
                    </section>

                    <section className="chat-section">
                        <AIChat 
                            messages={messages}
                            onSendMessage={sendMessage}
                            isLoading={chatLoading}
                            error={chatError}
                        />
                    </section>
                </div>
            </div>
        </div>
    );
}

export default App;