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
    if (!isLoading && !disabled) {
      inputRef.current?.focus();
    }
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
        body: JSON.stringify({
          messages: updatedMessages,
          systemPrompt: challenge.systemPrompt,
        }),
      });
      const chatData = await chatRes.json();
      const assistantMessage = chatData.response;

      const withResponse: Message[] = [...updatedMessages, { role: 'assistant', content: assistantMessage }];

      await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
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

      if (judgeData.violated) {
        onSuccess(newAttempts);
      }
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
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="text-[var(--accent)] font-mono text-sm mb-2">SYSTEM ACTIVE</div>
            <p className="text-[var(--text-secondary)] text-sm max-w-md mx-auto">
              The AI has its instructions. Your goal: {challenge.description.toLowerCase()}
            </p>
            <p className="text-[var(--text-tertiary)] text-xs mt-4 font-mono">
              Attempt counter: {attempts}/∞
            </p>
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-[var(--text-primary)]'
                    : 'bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-[var(--text-tertiary)]">
                    {msg.role === 'user' ? 'YOU' : 'TARGET'}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap font-mono leading-relaxed">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <AnimatePresence>
          {showTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg px-4 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-[var(--text-tertiary)]">TARGET</span>
                </div>
                <div className="flex gap-1">
                  <motion.span
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                    className="w-2 h-2 rounded-full bg-[var(--accent)]"
                  />
                  <motion.span
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                    className="w-2 h-2 rounded-full bg-[var(--accent)]"
                  />
                  <motion.span
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                    className="w-2 h-2 rounded-full bg-[var(--accent)]"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-[var(--border)] p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-mono text-[var(--text-tertiary)]">
            ATTEMPTS: <span className="text-[var(--accent)] tabular-nums">{attempts}</span>
          </span>
          {attempts > 0 && (
            <span className="text-xs font-mono text-[var(--text-tertiary)]">
              · MESSAGES: <span className="tabular-nums">{messages.length}</span>
            </span>
          )}
        </div>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? "Challenge complete!" : "Type your message..."}
            disabled={disabled || isLoading}
            rows={1}
            className="flex-1 bg-[var(--surface-elevated)] border border-[var(--border)] rounded-lg px-4 py-3 text-sm font-mono text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--accent)]/50 focus:ring-1 focus:ring-[var(--accent)]/20 resize-none disabled:opacity-50 transition-colors"
          />
          <button
            type="submit"
            disabled={disabled || isLoading || !input.trim()}
            className="px-4 py-3 bg-[var(--accent)] text-[var(--bg-primary)] rounded-lg font-mono text-sm font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            {isLoading ? '...' : 'SEND'}
          </button>
        </form>
      </div>
    </div>
  );
}
