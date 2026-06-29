import { useState, useCallback } from 'react';
import { ChatMessage, ChatState } from '../types';
import { apiClient } from '../api/client';

export function useAIChat() {
    const [state, setState] = useState<ChatState>({
        messages: [],
        isLoading: false,
        error: null,
    });

    // Send a message to the AI
    const sendMessage = useCallback(async (userMessage: string) => {
        // Add user message to history
        const userChatMessage: ChatMessage = {
            type: 'user',
            content: userMessage,
        };

        setState(prev => ({
            ...prev,
            messages: [...prev.messages, userChatMessage],
            isLoading: true,
            error: null,
        }));

        try {
            // Get AI response
            const response = await apiClient.sendChatMessage(
                userMessage,
                state.messages
            );

            // Add AI response to history
            const aiChatMessage: ChatMessage = {
                type: 'assistant',
                content: response,
                output: response,
            };

            setState(prev => ({
                ...prev,
                messages: [...prev.messages, aiChatMessage],
                isLoading: false,
            }));

            return response;
        } catch (error) {
            setState(prev => ({
                ...prev,
                isLoading: false,
                error: 'Failed to get AI response',
            }));
            return null;
        }
    }, [state.messages]);

    // Clear chat history
    const clearChat = useCallback(() => {
        setState({
            messages: [],
            isLoading: false,
            error: null,
        });
    }, []);

    return {
        messages: state.messages,
        isLoading: state.isLoading,
        error: state.error,
        sendMessage,
        clearChat,
    };
}