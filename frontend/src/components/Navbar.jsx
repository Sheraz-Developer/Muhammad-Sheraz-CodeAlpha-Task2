import { motion } from 'framer-motion';
import { Menu } from 'lucide-react';

export default function Navbar({ onToggleSidebar, faqCount = 54, isReady = true, isConnecting = false }) {
  return (
    <motion.nav
      initial={{ y: -56, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 h-14 bg-[#0d1117]/90 backdrop-blur-xl border-b border-[#30363d] flex items-center px-4 md:px-6"
    >
      <button
        type="button"
        onClick={onToggleSidebar}
        className="md:hidden mr-3 p-2 rounded-lg hover:bg-[#21262d] text-text-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue/50"
        aria-label="Toggle sidebar"
      >
        <Menu size={20} />
      </button>

      <div className="flex items-center gap-2 min-w-0">
        <span className="text-lg font-bold text-white tracking-tight">✦ NeuralBase</span>
        <span className="text-xs text-text-secondary hidden sm:inline">Support AI</span>
      </div>

      <div className="flex-1 flex justify-center">
        <span className="text-sm text-text-secondary hidden md:inline">FAQ Knowledge Base</span>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            {isReady ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-green" />
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-orange animate-pulse" />
            )}
          </span>
          <span className="text-xs text-text-secondary hidden sm:inline">
            {isConnecting ? 'Connecting…' : isReady ? 'AI Online' : 'Offline'}
          </span>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#21262d] border border-[#30363d] text-text-secondary">
          {faqCount}+ FAQs Indexed
        </span>
      </div>
    </motion.nav>
  );
}
