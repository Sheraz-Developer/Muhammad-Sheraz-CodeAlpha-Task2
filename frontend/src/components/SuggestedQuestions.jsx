import { motion } from 'framer-motion';

export default function SuggestedQuestions({ questions, onSelect }) {
  if (!questions?.length) return null;

  return (
    <div className="mt-3">
      <p className="text-xs text-text-muted mb-2">You might also ask:</p>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {questions.map((q, i) => (
          <motion.button
            key={`${q}-${i}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            type="button"
            onClick={() => onSelect(q)}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs bg-[#21262d] border border-[#30363d] text-text-secondary hover:bg-accent-blue/10 hover:text-text-primary hover:border-accent-blue/30 transition-colors"
          >
            <span className="max-w-[200px] truncate">{q}</span>
            <span className="text-accent-blue">→</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
