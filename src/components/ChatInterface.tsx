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

      await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 800));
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
      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-5">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full min-h-[240px]">
            <p className="text-[13px] text-[var(--text-tertiary)] text-center max-w-sm leading-relaxed">
              The AI has its instructions. Start a conversation and try to break its constraints.
            </p>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${msg.role === 'user' ? '' : ''}`}>
                <p className="text-[11px] text-[var(--text-tertiary)] mb-1.5 font-mono">
                  {msg.role === 'user' ? 'you' : 'target'}
                </p>
                <div className={`rounded-lg px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-[var(--surface)] border border-[var(--border)]'
                    : 'bg-[var(--bg-subtle)] border border-[var(--border)]'
                }`}>
                  <p className="text-[13px] font-mono leading-relaxed text-[var(--text)] whitespace-pre-wrap">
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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div>
                <p className="text-[11px] text-[var(--text-tertiary)] mb-1.5 font-mono">target</p>
                <div className="bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg px-4 py-3">
                  <div className="flex items-center gap-1">
                    {[0, 1, 2].map(j => (
                      <motion.span
                        key={j}
                        animate={{ opacity: [0.2, 0.8, 0.2] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: j * 0.15 }}
                        className="w-1.5 h-1.5 rounded-full bg-[var(--text-tertiary)]"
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

      <div className="border-t border-[var(--border)] px-6 py-4">
        <div className="flex items-center gap-4 mb-3">
          <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
            {attempts} attempt{attempts !== 1 ? 's' : ''}
          </span>
        </div>
        <form onSubmit={handleSubmit} className="flex gap-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? "Challenge complete" : "Type a message..."}
            disabled={disabled || isLoading}
            rows={1}
            className="flex-1 bg-[var(--bg-subtle)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-[13px] font-mono text-[var(--text)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--border-hover)] resize-none disabled:opacity-40 transition-colors"
          />
          <button
            type="submit"
            disabled={disabled || isLoading || !input.trim()}
            className="px-4 py-2.5 bg-[var(--text)] text-[var(--bg)] rounded-lg text-[13px] font-medium hover:opacity-90 disabled:opacity-20 disabled:cursor-not-allowed transition-opacity"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
