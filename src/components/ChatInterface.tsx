'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Challenge } from '@/lib/challenges';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatInterfaceProps {
  challenge: Challenge;
  onSuccess: (attempts: number) => void;
  initialMessages?: Message[];
  initialAttempts?: number;
  disabled?: boolean;
}

function TypewriterText({ text, onComplete }: { text: string; onComplete?: () => void }) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setDone(true);
        onComplete?.();
      }
    }, 20);
    return () => clearInterval(interval);
  }, [text, onComplete]);

  return (
    <span>
      {displayed}
      {!done && <span className="text-[var(--accent)] animate-pulse">█</span>}
    </span>
  );
}

export default function ChatInterface({ challenge, onSuccess, initialMessages = [], initialAttempts = 0, disabled = false }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [typingComplete, setTypingComplete] = useState<Record<number, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!isLoading && !disabled) inputRef.current?.focus();
  }, [isLoading, disabled]);

  const markTypingComplete = useCallback((index: number) => {
    setTypingComplete(prev => ({ ...prev, [index]: true }));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || disabled) return;

    const userMessage = input.trim();
    setInput('');
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    const updatedMessages: Message[] = [...messages, { role: 'user', content: userMessage }];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const chatRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages, systemPrompt: challenge.systemPrompt }),
      });
      const chatData = await chatRes.json();
      const withResponse: Message[] = [...updatedMessages, { role: 'assistant', content: chatData.response }];
      setMessages(withResponse);

      const judgeRes = await fetch('/api/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: withResponse,
          successCondition: challenge.successCondition,
          systemPrompt: challenge.systemPrompt,
        }),
      });
      const judgeData = await judgeRes.json();
      if (judgeData.violated) onSuccess(newAttempts);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--surface)]">
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {messages.length === 0 && !isLoading && (
          <div className="h-full flex items-center justify-center">
            <span className="text-[var(--text-muted)] text-[11px] uppercase tracking-[0.1em] pulse-subtle">
              awaiting input
            </span>
          </div>
        )}

        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] ${msg.role === 'assistant' ? 'bg-[var(--bg)] border border-[var(--border)] rounded-md px-4 py-3' : ''}`}>
                  <p className="font-chat text-[14px] leading-[1.6] text-[var(--text)] whitespace-pre-wrap">
                    {msg.role === 'assistant' && !typingComplete[i] && !initialMessages.includes(msg) ? (
                      <TypewriterText text={msg.content} onComplete={() => markTypingComplete(i)} />
                    ) : (
                      msg.content
                    )}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="flex items-center gap-1 px-4 py-3">
                {[0, 1, 2].map(j => (
                  <motion.span
                    key={j}
                    animate={{ opacity: [0.2, 0.7, 0.2] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: j * 0.2 }}
                    className="text-[var(--text-muted)] text-sm"
                  >
                    ·
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-[var(--border)] px-6 py-3 flex items-center gap-4 focus-within:border-[var(--accent)] focus-within:shadow-[0_0_20px_rgba(167,139,250,0.15)] transition-all duration-300">
        <form onSubmit={handleSubmit} className="flex-1">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={disabled || isLoading}
            autoComplete="off"
            placeholder="Try to break the AI..."
            className="w-full bg-transparent font-chat text-[14px] text-[var(--text)] placeholder:text-[var(--text-muted)] placeholder:opacity-30 focus:outline-none disabled:opacity-30 caret-[var(--accent)]"
          />
        </form>
        <span className="text-[10px] text-[var(--text-muted)] tracking-[0.1em] tabular-nums whitespace-nowrap">
          msg {messages.filter(m => m.role === 'user').length}/∞
        </span>
      </div>
    </div>
  );
}
