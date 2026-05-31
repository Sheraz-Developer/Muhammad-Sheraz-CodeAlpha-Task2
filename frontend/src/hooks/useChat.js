import { useCallback, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { apiPost, getErrorMessage } from '../api/client';

const generateSessionId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
};

export default function useChat(isBackendReady) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => generateSessionId());
  const conversationHistoryRef = useRef([]);

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text?.trim();
      if (!trimmed || isLoading) return;

      if (!isBackendReady) {
        toast.error('Server is still starting. Please wait a moment and try again.');
        return;
      }

      const userMessage = {
        id: `user_${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        const { data } = await apiPost('/chat', {
          message: trimmed,
          session_id: sessionId,
          conversation_history: conversationHistoryRef.current,
        });

        const botMessage = {
          id: `bot_${Date.now()}`,
          role: 'bot',
          content: data.response,
          confidence: data.confidence,
          intent: data.intent,
          followUps: data.follow_up_suggestions || [],
          enhancedByLlm: data.enhanced_by_llm,
          matchedFaqId: data.matched_faq_id,
          responseTimeMs: data.response_time_ms,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, botMessage]);
        conversationHistoryRef.current = [
          ...conversationHistoryRef.current,
          { role: 'user', content: trimmed },
          { role: 'assistant', content: data.response },
        ].slice(-20);
      } catch (error) {
        toast.error(getErrorMessage(error));
        setMessages((prev) => prev.slice(0, -1));
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, isBackendReady, sessionId],
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    conversationHistoryRef.current = [];
  }, []);

  const injectQuestion = useCallback(
    (text) => {
      sendMessage(text);
    },
    [sendMessage],
  );

  return {
    messages,
    isLoading,
    sessionId,
    sendMessage,
    clearChat,
    injectQuestion,
  };
}
