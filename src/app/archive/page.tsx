'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { getDailyChallenge, getDayNumber, Challenge } from '@/lib/challenges';
import { getStats, recordWin } from '@/lib/storage';

function DifficultyDots({ level }: { level: string }) {
  const filled = level === 'Easy' ? 1 : level === 'Medium' ? 2 : level === 'Hard' ? 3 : 4;
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4].map(i => (
        <span key={i} className={`inline-block w-[5px] h-[5px] rounded-full ${i <= filled ? 'bg-[var(--text)]' : 'bg-[var(--border)]'}`} />
      ))}
    </span>
  );
}

export default function ArchivePage() {
  const [mounted, setMounted] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [solved, setSolved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => setMounted(true), []);

  const dayNum = getDayNumber();
  const stats = getStats();

  const pastDays = Array.from({ length: Math.min(dayNum - 1, 30) }, (_, i) => {
    const day = dayNum - 1 - i;
    const date = new Date();
    date.setDate(date.getDate() - (i + 1));
    const challenge = getDailyChallenge(date);
    const dateStr = date.toISOString().split('T')[0];
    const result = stats.dailyHistory[dateStr];
    return { day, date, challenge, result, dateStr };
  });

  const handleSuccess = (attemptCount: number) => {
    if (!selectedChallenge) return;
    setSolved(true);
    setAttempts(attemptCount);
    setShowModal(true);
    recordWin(selectedChallenge.id, attemptCount, selectedChallenge.category);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <span className="text-[var(--text-muted)] text-[11px] uppercase tracking-[0.1em]">loading</span>
      </div>
    );
  }

  if (selectedChallenge) {
    return (
      <div className="h-screen bg-[var(--bg)] flex flex-col overflow-hidden">
        <Header />
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          <div className="lg:w-[40%] border-b lg:border-b-0 lg:border-r border-[var(--border)] p-6 lg:p-8 flex flex-col">
            <button
              onClick={() => { setSelectedChallenge(null); setSolved(false); setAttempts(0); }}
              className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors mb-6"
            >
              ← back
            </button>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)]">day {selectedDay}</span>
              <DifficultyDots level={selectedChallenge.difficulty} />
            </div>
            <h1 className="font-display text-[24px] font-normal tracking-[-0.02em] text-[var(--text)] mb-4">
              {selectedChallenge.title}
            </h1>
            <p className="text-[13px] text-[var(--text-muted)] leading-relaxed">
              {selectedChallenge.description}
            </p>
            <div className="mt-auto">
              <p className="font-display text-[64px] font-bold tracking-[-0.04em] text-[var(--accent)] leading-none">
                {attempts}
              </p>
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] mt-1">
                attempt{attempts !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex-1 min-h-0 flex flex-col">
            <ChatInterface challenge={selectedChallenge} onSuccess={handleSuccess} disabled={solved} />
          </div>
        </div>
        <SuccessModal show={showModal} challenge={selectedChallenge} attempts={attempts} dayNumber={selectedDay} onClose={() => setShowModal(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Header />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-display text-[48px] font-bold tracking-[-0.04em] text-[var(--text)] mb-2">
          archive
        </h1>
        <p className="text-[13px] text-[var(--text-muted)] mb-8">
          past 30 days
        </p>

        {pastDays.length === 0 ? (
          <p className="text-[var(--text-muted)] text-[13px] py-12 text-center">
            No past challenges yet. Come back tomorrow.
          </p>
        ) : (
          <div className="border-t border-[var(--border)]">
            {pastDays.map(({ day, date, challenge, result }) => (
              <button
                key={day}
                onClick={() => { setSelectedChallenge(challenge); setSelectedDay(day); }}
                className="w-full text-left py-4 border-b border-[var(--border)] flex items-center gap-4 group hover:bg-[var(--surface)] transition-colors -mx-3 px-3"
              >
                <span className="font-display text-[14px] font-bold text-[var(--text-muted)] tabular-nums w-10">
                  {day}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="text-[14px] text-[var(--text)]">
                    {challenge.title}
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-muted)] tracking-[0.1em]">
                  {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                <DifficultyDots level={challenge.difficulty} />
                {result?.won && (
                  <span className="font-display text-[12px] text-[var(--accent)] tabular-nums">
                    {result.attempts}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
