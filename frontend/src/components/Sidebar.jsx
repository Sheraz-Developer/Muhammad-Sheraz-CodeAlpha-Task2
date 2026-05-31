import { motion, AnimatePresence } from 'framer-motion';
import {
  Rocket,
  CreditCard,
  Shield,
  Plug,
  Gauge,
  Wrench,
  Brain,
  Users,
  ChevronRight,
  X,
} from 'lucide-react';

const CATEGORY_ICONS = {
  'Getting Started': Rocket,
  'Pricing & Plans': CreditCard,
  'Data & Security': Shield,
  Integrations: Plug,
  Performance: Gauge,
  Troubleshooting: Wrench,
  'AI Features': Brain,
  'Account Management': Users,
};

export default function Sidebar({
  categories,
  selectedCategory,
  onSelectCategory,
  categoryQuestions,
  onQuestionClick,
  isOpen,
  onClose,
  chatReady = true,
}) {
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-[45] md:hidden"
          />
        )}
      </AnimatePresence>

      <aside
        className={`fixed md:static top-14 left-0 bottom-0 z-50 w-[280px] bg-[#0d1117] md:bg-transparent border-r border-[#30363d] flex flex-col overflow-hidden transition-transform duration-300 ease-out md:translate-x-0 md:transition-none shadow-xl md:shadow-none
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="flex items-center justify-between min-h-[52px] px-4 py-3 border-b border-[#30363d] md:border-none shrink-0">
          <h2 className="text-sm font-semibold text-text-primary leading-none">Browse Topics</h2>
          <button
            type="button"
            onClick={onClose}
            className="md:hidden shrink-0 w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[#21262d] text-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/50"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1 min-h-0">
          {categories.length === 0 ? (
            <p className="px-3 py-2 text-xs text-text-muted">Loading categories…</p>
          ) : (
            categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.name] || Rocket;
              const isActive = selectedCategory === cat.name;

              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => onSelectCategory(cat.name)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all
                    ${isActive
                      ? 'bg-[#21262d] border-l-2 border-accent-blue pl-[10px]'
                      : 'hover:bg-[#161b22] border-l-2 border-transparent'
                    }`}
                >
                  <Icon size={16} className={isActive ? 'text-accent-blue' : 'text-text-secondary'} />
                  <span className={`flex-1 text-sm ${isActive ? 'text-text-primary font-medium' : 'text-text-secondary'}`}>
                    {cat.name}
                  </span>
                  <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-[#161b22] text-text-muted">
                    {cat.count}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <AnimatePresence mode="wait">
          {selectedCategory && (
            <motion.div
              key={selectedCategory}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="border-t border-[#30363d] p-3 overflow-hidden shrink-0"
            >
              <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2 px-1">
                Suggested Questions
              </h3>
              {categoryQuestions.length === 0 ? (
                <p className="px-3 py-2 text-xs text-text-muted">
                  {chatReady ? 'No questions found.' : 'Waiting for server…'}
                </p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {categoryQuestions.slice(0, 6).map((faq, i) => (
                    <motion.button
                      key={faq.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      type="button"
                      onClick={() => {
                        onQuestionClick(faq.question);
                        onClose();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs text-text-secondary hover:bg-accent-blue/10 hover:text-text-primary transition-colors group"
                    >
                      <span className="flex-1 line-clamp-2">{faq.question}</span>
                      <ChevronRight size={14} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-accent-blue" />
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </>
  );
}
