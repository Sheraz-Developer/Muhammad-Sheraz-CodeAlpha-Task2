import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Copy, Check } from 'lucide-react';
import ConfidenceBadge from './ConfidenceBadge';
import SuggestedQuestions from './SuggestedQuestions';
import useClipboard from '../hooks/useClipboard';

function TypewriterText({ text, onComplete }) {
  const [displayed, setDisplayed] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const onCompleteRef = useRef(onComplete);
  const skipAnimation = text.length > 300;

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (skipAnimation) {
      setDisplayed(text);
      setShowCursor(false);
      onCompleteRef.current?.();
      return undefined;
    }

    let index = 0;
    setDisplayed('');
    setShowCursor(true);

    const interval = setInterval(() => {
      index += 1;
      setDisplayed(text.slice(0, index));
      if (index >= text.length) {
        clearInterval(interval);
        setShowCursor(false);
        onCompleteRef.current?.();
      }
    }, 12);

    return () => clearInterval(interval);
  }, [text, skipAnimation]);

  if (skipAnimation) {
    return <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">{text}</p>;
  }

  return (
    <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
      {displayed}
      {showCursor && <span className="inline-block w-0.5 h-4 bg-accent-blue ml-0.5 align-middle animate-blink-cursor" />}
    </p>
  );
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ message, onFollowUp }) {
  const { copy, copied } = useClipboard();
  const [showFollowUps, setShowFollowUps] = useState(false);
  const handleTypewriterComplete = useCallback(() => setShowFollowUps(true), []);
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="flex justify-end gap-3 px-4 py-2"
      >
        <div className="max-w-[75%] md:max-w-[65%]">
          <div className="bg-accent-blue/20 border border-accent-blue/30 border-l-2 border-l-accent-blue rounded-2xl rounded-tr-sm px-4 py-3">
            <p className="text-sm text-text-primary leading-relaxed">{message.content}</p>
          </div>
          <p className="text-[10px] font-mono text-text-muted mt-1 text-right">{formatTime(message.timestamp)}</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-accent-blue/20 border border-accent-blue/30 flex items-center justify-center shrink-0 mt-1">
          <User size={14} className="text-accent-blue" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="flex justify-start gap-3 px-4 py-2"
    >
      <div className="w-8 h-8 rounded-full bg-[#21262d] border border-[#30363d] flex items-center justify-center shrink-0 mt-1">
        <span className="text-accent-blue text-sm animate-pulse-soft">✦</span>
      </div>
      <div className="max-w-[75%] md:max-w-[65%] relative group">
        <button
          type="button"
          onClick={() => copy(message.content)}
          className="absolute -top-2 -right-2 p-1.5 rounded-lg bg-[#21262d] border border-[#30363d] opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#30363d] z-10"
          aria-label="Copy message"
        >
          {copied ? (
            <Check size={14} className="text-accent-green" />
          ) : (
            <Copy size={14} className="text-text-secondary" />
          )}
        </button>

        <div className="bg-[#161b22] border border-[#30363d] rounded-2xl rounded-tl-sm px-4 py-3">
          <TypewriterText
            text={message.content}
            onComplete={handleTypewriterComplete}
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <ConfidenceBadge
              confidence={message.confidence ?? 0}
              enhancedByLlm={message.enhancedByLlm}
            />
            {message.intent && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#21262d] text-text-muted capitalize">
                {message.intent.replace('_', ' ')}
              </span>
            )}
          </div>

          {showFollowUps && message.followUps?.length > 0 && (
            <SuggestedQuestions questions={message.followUps} onSelect={onFollowUp} />
          )}
        </div>
        <p className="text-[10px] font-mono text-text-muted mt-1">{formatTime(message.timestamp)}</p>
      </div>
    </motion.div>
  );
}
