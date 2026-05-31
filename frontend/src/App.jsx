import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import useChat from './hooks/useChat';
import useBackendReady from './hooks/useBackendReady';
import { apiGet } from './api/client';

const STATIC_CATEGORIES = [
  { name: 'Getting Started', count: 8 },
  { name: 'Pricing & Plans', count: 6 },
  { name: 'Data & Security', count: 7 },
  { name: 'Integrations', count: 7 },
  { name: 'Performance', count: 6 },
  { name: 'Troubleshooting', count: 8 },
  { name: 'AI Features', count: 6 },
  { name: 'Account Management', count: 6 },
];

const FALLBACK_QUESTIONS = [
  { id: '1', question: 'How do I create my first NeuralBase project?' },
  { id: '2', question: 'Is there a free tier available?' },
  { id: '3', question: 'How is my data encrypted?' },
  { id: '4', question: 'What integrations does NeuralBase support?' },
  { id: '5', question: 'How fast are NeuralBase queries?' },
  { id: '6', question: 'How does NeuralBase AI work?' },
];

export default function App() {
  const { isReady, isConnecting, faqCount, error, retry } = useBackendReady();
  const { messages, isLoading, sendMessage, injectQuestion } = useChat(isReady);
  const [inputValue, setInputValue] = useState('');
  const [categories, setCategories] = useState(STATIC_CATEGORIES);
  const [suggestedQuestions, setSuggestedQuestions] = useState(FALLBACK_QUESTIONS);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryQuestions, setCategoryQuestions] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isReady) return undefined;

    let cancelled = false;

    const loadInitialData = async () => {
      try {
        const [categoriesRes, suggestedRes] = await Promise.all([
          apiGet('/categories'),
          apiGet('/suggested'),
        ]);
        if (cancelled) return;
        setCategories(categoriesRes.data.categories || STATIC_CATEGORIES);
        setSuggestedQuestions(suggestedRes.data.questions || FALLBACK_QUESTIONS);
      } catch {
        if (!cancelled) {
          setSuggestedQuestions(FALLBACK_QUESTIONS);
        }
      }
    };

    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [isReady]);

  const loadCategoryQuestions = useCallback(async (category) => {
    if (!isReady) return;
    try {
      const { data } = await apiGet(`/faqs/${encodeURIComponent(category)}`);
      setCategoryQuestions(data.faqs || []);
    } catch {
      setCategoryQuestions([]);
    }
  }, [isReady]);

  useEffect(() => {
    if (selectedCategory && isReady) {
      loadCategoryQuestions(selectedCategory);
    }
  }, [selectedCategory, isReady, loadCategoryQuestions]);

  const handleSelectCategory = useCallback((category) => {
    setSelectedCategory(category);
    if (!isReady) {
      setCategoryQuestions([]);
    }
  }, [isReady]);

  const handleSend = useCallback(
    (text) => {
      sendMessage(text);
      setInputValue('');
    },
    [sendMessage],
  );

  const handleQuestionClick = useCallback(
    (question) => {
      injectQuestion(question);
      setInputValue('');
    },
    [injectQuestion],
  );

  return (
    <div className="h-full flex flex-col bg-deep relative overflow-hidden">
      <ParticleBackground />
      <Navbar
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        faqCount={faqCount}
        isReady={isReady}
        isConnecting={isConnecting}
      />

      {(isConnecting || error) && (
        <div className="fixed top-14 left-0 right-0 z-30 px-4 py-2 pointer-events-none">
          <div
            className={`mx-auto max-w-3xl rounded-lg border px-4 py-3 text-sm pointer-events-auto ${
              error
                ? 'border-accent-red/40 bg-accent-red/10 text-accent-red'
                : 'border-accent-blue/40 bg-accent-blue/10 text-text-primary'
            }`}
          >
            {error ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={retry}
                  className="rounded-md bg-[#21262d] px-3 py-1 text-xs text-text-primary hover:bg-[#30363d]"
                >
                  Retry connection
                </button>
              </div>
            ) : (
              'Starting NeuralBase AI backend… Loading FAQ index (this can take 1–3 minutes on first run).'
            )}
          </div>
        </div>
      )}

      <div className="flex flex-1 pt-14 min-h-0 relative z-10">
        <Sidebar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          categoryQuestions={categoryQuestions}
          onQuestionClick={handleQuestionClick}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          chatReady={isReady}
        />

        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col flex-1 min-w-0"
        >
          <ChatWindow
            messages={messages}
            isLoading={isLoading}
            suggestedQuestions={suggestedQuestions}
            onQuestionClick={handleQuestionClick}
            onFollowUp={handleQuestionClick}
            disabled={!isReady}
          />
          <InputBar
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSend}
            isLoading={isLoading}
            disabled={!isReady}
          />
        </motion.main>
      </div>
    </div>
  );
}
