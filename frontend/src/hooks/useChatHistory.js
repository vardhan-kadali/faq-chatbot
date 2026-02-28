import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'faq_chat_history';

/**
 * Manages chat message history with localStorage persistence.
 * Each message: { id, role: 'user'|'bot', content, timestamp, meta? }
 */
export function useChatHistory() {
  const [messages, setMessages] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Persist to localStorage whenever messages change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Storage quota exceeded — silently ignore
    }
  }, [messages]);

  const addMessage = useCallback((role, content, meta = null) => {
    const msg = {
      id: crypto.randomUUID(),
      role,
      content,
      timestamp: new Date().toISOString(),
      meta,
    };
    setMessages(prev => [...prev, msg]);
    return msg;
  }, []);

  const clearHistory = useCallback(() => {
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { messages, addMessage, clearHistory };
}
