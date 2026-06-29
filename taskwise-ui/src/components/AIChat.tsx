import React, { useState } from 'react';
import { ChatMessage } from '../types';

interface AIChatProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
    error: string | null;
}

export const AIChat: React.FC<AIChatProps> = ({ messages, onSendMessage, isLoading, error }) => {
    const [input, setInput] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    return (
        <div className="ai-chat">
            <div className="chat-header">
                <h3>🤖 AI Assistant</h3>
                <p>Ask me to manage your tasks!</p>
            </div>
            
            <div className="chat-messages">
                {messages.length === 0 ? (
                    <div className="chat-empty">
                        <p>Try saying: "Add a task for grocery shopping"</p>
                        <p>or "Show me all my tasks"</p>
                    </div>
                ) : (
                    messages.map((msg, index) => (
                        <div key={index} className={`message message-${msg.type}`}>
                            <strong>{msg.type === 'user' ? 'You' : 'AI'}:</strong>
                            <span>{msg.output || msg.content}</span>
                        </div>
                    ))
                )}
                
                {isLoading && (
                    <div className="message message-assistant loading">
                        <span>AI is thinking...</span>
                    </div>
                )}
                
                {error && (
                    <div className="message message-error">
                        <span>❌ {error}</span>
                    </div>
                )}
            </div>

            <form className="chat-input" onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask AI to manage tasks..."
                    disabled={isLoading}
                />
                <button type="submit" disabled={isLoading || !input.trim()}>
                    {isLoading ? 'Sending...' : 'Send'}
                </button>
            </form>
        </div>
    );
};