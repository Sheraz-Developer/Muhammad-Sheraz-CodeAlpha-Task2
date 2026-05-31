import { motion } from 'framer-motion';
import {
  Rocket,
  CreditCard,
  Shield,
  Plug,
  Gauge,
  Brain,
} from 'lucide-react';

const ICONS = [Rocket, Shield, CreditCard, Plug, Gauge, Brain];

export default function WelcomeScreen({ suggestedQuestions, onQuestionClick, disabled = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center h-full px-6 py-12"
    >
      <motion.div
        animate={{ scale: [1, 1.05, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-6"
      >
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="40" r="8" fill="#388bfd" opacity="0.9" />
          <circle cx="20" cy="25" r="5" fill="#bc8cff" opacity="0.7" />
          <circle cx="60" cy="25" r="5" fill="#bc8cff" opacity="0.7" />
          <circle cx="15" cy="55" r="5" fill="#3fb950" opacity="0.7" />
          <circle cx="65" cy="55" r="5" fill="#3fb950" opacity="0.7" />
          <circle cx="40" cy="15" r="4" fill="#388bfd" opacity="0.5" />
          <circle cx="40" cy="65" r="4" fill="#388bfd" opacity="0.5" />
          <line x1="40" y1="40" x2="20" y2="25" stroke="#388bfd" strokeWidth="1" opacity="0.4" />
          <line x1="40" y1="40" x2="60" y2="25" stroke="#388bfd" strokeWidth="1" opacity="0.4" />
          <line x1="40" y1="40" x2="15" y2="55" stroke="#388bfd" strokeWidth="1" opacity="0.4" />
          <line x1="40" y1="40" x2="65" y2="55" stroke="#388bfd" strokeWidth="1" opacity="0.4" />
          <line x1="40" y1="40" x2="40" y2="15" stroke="#388bfd" strokeWidth="1" opacity="0.3" />
          <line x1="40" y1="40" x2="40" y2="65" stroke="#388bfd" strokeWidth="1" opacity="0.3" />
        </svg>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-2xl md:text-3xl font-bold text-text-primary mb-2 text-center"
      >
        How can I help you today?
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-text-secondary text-sm md:text-base text-center max-w-md mb-8"
      >
        Ask anything about NeuralBase. I have answers to 50+ common questions.
      </motion.p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {suggestedQuestions.map((item, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <motion.button
              key={item.id || i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              whileHover={{ y: -4, borderColor: 'rgba(56,139,253,0.5)' }}
              type="button"
              disabled={disabled}
              onClick={() => !disabled && onQuestionClick(item.question)}
              className="flex items-start gap-3 p-4 rounded-xl bg-[#161b22] border border-[#30363d] hover:shadow-[0_0_20px_rgba(56,139,253,0.15)] transition-all text-left group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              <div className="p-2 rounded-lg bg-accent-blue/10 group-hover:bg-accent-blue/20 transition-colors">
                <Icon size={18} className="text-accent-blue" />
              </div>
              <span className="text-sm text-text-primary leading-snug">{item.question}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
