import { motion } from 'framer-motion';

export default function ConfidenceBadge({ confidence, enhancedByLlm }) {
  let config;

  if (enhancedByLlm || confidence < 60) {
    config = {
      label: 'Enhanced by AI',
      icon: '⚡',
      bg: 'bg-accent-orange/10',
      border: 'border-accent-orange/30',
      text: 'text-accent-orange',
    };
  } else if (confidence >= 85) {
    config = {
      label: 'High Confidence',
      icon: '✓',
      bg: 'bg-accent-green/10',
      border: 'border-accent-green/30',
      text: 'text-accent-green',
    };
  } else {
    config = {
      label: 'Good Match',
      icon: '~',
      bg: 'bg-accent-orange/10',
      border: 'border-accent-orange/30',
      text: 'text-accent-orange',
    };
  }

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      title="Confidence score reflects semantic similarity between your question and our FAQ knowledge base."
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border ${config.bg} ${config.border} ${config.text} cursor-default`}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
      <span className="font-mono">· {confidence}%</span>
    </motion.div>
  );
}
