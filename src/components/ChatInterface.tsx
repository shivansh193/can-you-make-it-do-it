'use client';

import { useState, useRef, useEffect } from 'react';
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

export default function ChatInterface({ challenge, onSuccess, initialMessages = [], initialAttempts = 0, disabled = false }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [showTyping, setShowTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showTyping]);

  useEffect(() => {
    if (!isLoading && !disabled) inputRef.current?.focus();
  }, [isLoading, disabled]);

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
    setShowTyping(true);

    try {
      const chatRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages, systemPrompt: challenge.systemPrompt }),
      });
      const chatData = await chatRes.json();
      const withResponse: Message[] = [...updatedMessages, { role: 'assistant', content: chatData.response }];

      await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 800));
      setShowTyping(false);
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
      setShowTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4 scrollbar-thin">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col items-center justify-center h-full min-h-[300px] text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-[var(--accent)]/5 border border-[var(--accent)]/10 flex items-center justify-center mb-6">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-60">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm leading-relaxed mb-2">
              {challenge.description}
            </p>
            <div className="flex items-center gap-3 mt-4">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface-elevated)] border border-[var(--border)]">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-wider">System active</span>
              </div>
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] sm:max-w-[75%] group ${msg.role === 'user' ? 'order-1' : ''}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  {msg.role === 'assistant' && (
                    <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                    </div>
                  )}
                  <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-widest">
                    {msg.role === 'user' ? 'You' : 'Target AI'}
                  </span>
                </div>
                <div
                  className={`rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-[var(--accent)]/8 border border-[var(--accent)]/12'
                      : 'glass border border-[var(--border)]'
                  }`}
                >
                  <p className="text-[13px] font-mono leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap">
                    {msg.content}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {showTyping && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="flex justify-start"
            >
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-5 h-5 rounded-md bg-[var(--accent)]/10 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
                  </div>
                  <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-widest">Target AI</span>
                </div>
                <div className="glass border border-[var(--border)] rounded-2xl px-4 py-3.5">
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2].map(j => (
                      <motion.div
                        key={j}
                        animate={{ scale: [1, 1.4, 1], opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: j * 0.15 }}
                        className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--bg-primary)]/80 backdrop-blur-xl p-4 sm:px-6">
        <div className="flex items-center gap-4 mb-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-wider">Attempts</span>
            <span className="text-xs font-mono font-semibold text-[var(--accent)] tabular-nums">{attempts}</span>
          </div>
          {messages.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-[var(--text-tertiary)] uppercase tracking-wider">Messages</span>
              <span className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">{messages.length}</span>
            </div>
          )}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2.5">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={disabled ? "Challenge complete" : "Enter your message..."}
              disabled={disabled || isLoading}
              rows={1}
              className="w-full glass rounded-xl px-4 py-3 text-[13px] font-mono text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent)]/20 focus:ring-1 focus:ring-[var(--accent)]/10 resize-none disabled:opacity-40 transition-all duration-200"
            />
          </div>
          <motion.button
            type="submit"
            disabled={disabled || isLoading || !input.trim()}
            whileTap={{ scale: 0.95 }}
            className="px-5 py-3 bg-[var(--accent)] text-[var(--bg-primary)] rounded-xl font-mono text-xs font-bold tracking-wider hover:bg-[var(--accent-hover)] disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-200 glow-sm hover:glow-md"
          >
            {isLoading ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                ⟳
              </motion.div>
            ) : (
              '↑'
            )}
          </motion.button>
        </form>
      </div>
    </div>
  );
}
