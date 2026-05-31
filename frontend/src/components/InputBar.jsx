import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';

export default function InputBar({ onSend, isLoading, value, onChange, disabled = false }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    const maxHeight = 120;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
  }, [value]);

  const handleSubmit = () => {
    if (!value.trim() || isLoading || disabled) return;
    onSend(value.trim());
    onChange('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="shrink-0 bg-[#161b22]/80 backdrop-blur-xl border-t border-[#30363d] px-4 py-3"
    >
      <div className="flex items-end gap-3 max-w-4xl mx-auto">
        <div className="flex-1 relative">
          <motion.textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? 'Waiting for server to start…' : 'Ask a question about NeuralBase...'}
            rows={1}
            disabled={isLoading || disabled}
            whileFocus={{ scale: 1.005 }}
            className="w-full resize-none bg-[#0d1117] border border-[#30363d] focus:border-accent-blue rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors disabled:opacity-50"
          />
          <span className="hidden md:block absolute -top-5 left-1 text-[10px] text-text-muted">
            Press Enter to send
          </span>
          {value.length > 200 && (
            <span className="absolute bottom-1 right-3 text-[10px] font-mono text-text-muted">
              {value.length}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          onClick={handleSubmit}
          disabled={!value.trim() || isLoading || disabled}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="shrink-0 w-11 h-11 rounded-full bg-accent-blue flex items-center justify-center text-white disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(56,139,253,0.4)] transition-shadow"
          aria-label="Send message"
        >
          <Send size={18} />
        </motion.button>
      </div>
    </motion.div>
  );
}
