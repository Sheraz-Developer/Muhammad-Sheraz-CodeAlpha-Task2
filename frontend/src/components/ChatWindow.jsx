import { AnimatePresence } from 'framer-motion';
import useAutoScroll from '../hooks/useAutoScroll';
import WelcomeScreen from './WelcomeScreen';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';

function TimeSeparator({ timestamp }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="flex-1 h-px bg-[#30363d]" />
      <span className="text-[10px] font-mono text-text-muted">
        {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
      <div className="flex-1 h-px bg-[#30363d]" />
    </div>
  );
}

function shouldShowSeparator(messages, index) {
  if (index === 0) return false;
  const prev = new Date(messages[index - 1].timestamp);
  const curr = new Date(messages[index].timestamp);
  return (curr - prev) / 60000 > 5;
}

export default function ChatWindow({
  messages,
  isLoading,
  suggestedQuestions,
  onQuestionClick,
  onFollowUp,
  disabled = false,
}) {
  const scrollRef = useAutoScroll(messages, isLoading);
  const showWelcome = messages.length === 0 && !isLoading;

  return (
    <div className="flex flex-col flex-1 min-h-0 relative">
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {showWelcome ? (
            <WelcomeScreen
              key="welcome"
              suggestedQuestions={suggestedQuestions}
              onQuestionClick={onQuestionClick}
              disabled={disabled}
            />
          ) : (
            <div key="messages" className="py-4 space-y-1">
              {messages.map((msg, i) => (
                <div key={msg.id}>
                  {shouldShowSeparator(messages, i) && (
                    <TimeSeparator timestamp={msg.timestamp} />
                  )}
                  <MessageBubble message={msg} onFollowUp={onFollowUp} />
                </div>
              ))}
              <AnimatePresence>
                {isLoading && <TypingIndicator key="typing" />}
              </AnimatePresence>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
