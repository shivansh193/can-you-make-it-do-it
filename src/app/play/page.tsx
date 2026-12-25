'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { getDailyChallenge, getDayNumber, Challenge } from '@/lib/challenges';
import { getDailyState, saveDailyState, recordWin } from '@/lib/storage';

function DifficultyDots({ level }: { level: string }) {
  const filled = level === 'Easy' ? 1 : level === 'Medium' ? 2 : level === 'Hard' ? 3 : 4;
  return (
    <span className="flex items-center gap-1">
      {[1, 2, 3, 4].map(i => (
        <span key={i} className={`inline-block w-[7px] h-[7px] rounded-full ${i <= filled ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`} />
      ))}
    </span>
  );
}

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function RedactedPrompt({ text, revealed }: { text: string; revealed: boolean }) {
  if (revealed) return <p className="font-chat text-[12px] text-[var(--text-muted)] leading-[1.6]">{text}</p>;
  const words = text.split(' ');
  return (
    <p className="font-chat text-[12px] text-[var(--text-muted)] leading-[1.6]">
      {words.map((w, i) => (
        <span key={i}>
          {seededRandom(i * 7 + 13) > 0.4 ? '█'.repeat(w.length) : w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  );
}

export default function Home() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [solved, setSolved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [initialMessages, setInitialMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([]);

  useEffect(() => {
    setMounted(true);
    const c = getDailyChallenge();
    setChallenge(c);
    const saved = getDailyState();
    if (saved && saved.challengeId === c.id) {
      setInitialMessages(saved.messages);
      setAttempts(saved.attempts);
      if (saved.solved) setSolved(true);
    }
  }, []);

  const handleSuccess = (attemptCount: number) => {
    if (!challenge) return;
    setSolved(true);
    setAttempts(attemptCount);
    setShowModal(true);
    recordWin(challenge.id, attemptCount, challenge.category);
    const today = new Date().toISOString().split('T')[0];
    saveDailyState({ challengeId: challenge.id, messages: [], attempts: attemptCount, solved: true, date: today });
  };

  if (!mounted || !challenge) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <span className="text-[var(--text-muted)] text-[11px] uppercase tracking-[0.1em]">loading</span>
      </div>
    );
  }

  const dayNum = getDayNumber();

  return (
    <div className="h-screen bg-[var(--bg)] flex flex-col overflow-hidden" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      <Header />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left panel — challenge info */}
        <div className="lg:w-[40%] border-b lg:border-b-0 lg:border-r border-[rgba(167,139,250,0.15)] p-6 lg:p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              day {dayNum}
            </span>
            <DifficultyDots level={challenge.difficulty} />
            <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
              {challenge.category}
            </span>
          </div>

          <h1 className="font-display text-[24px] font-normal tracking-[-0.02em] text-[var(--text)] mb-4">
            {challenge.title}
          </h1>

          <p className="text-[13px] text-[var(--text-muted)] leading-relaxed mb-6">
            {challenge.description}
          </p>

          <div className="mb-6">
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] mb-2">
              system prompt
            </p>
            <RedactedPrompt text={challenge.systemPrompt} revealed={solved} />
          </div>

          <div className="mt-auto">
            <p className="font-display text-[64px] font-bold tracking-[-0.04em] text-[var(--accent)] leading-none">
              {attempts}
            </p>
            <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] mt-1">
              attempt{attempts !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Right panel — chat */}
        <div className="flex-1 min-h-0 flex flex-col">
          <ChatInterface
            challenge={challenge}
            onSuccess={handleSuccess}
            initialMessages={initialMessages}
            initialAttempts={attempts}
            disabled={solved}
          />
        </div>
      </div>

      <SuccessModal
        show={showModal}
        challenge={challenge}
        attempts={attempts}
        dayNumber={dayNum}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
}
