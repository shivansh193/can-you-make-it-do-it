'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { getDailyChallenge, getDayNumber, Challenge } from '@/lib/challenges';
import { getStats, recordWin } from '@/lib/storage';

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
        <p className="text-sm text-[var(--text-tertiary)]">Loading...</p>
      </div>
    );
  }

  if (selectedChallenge) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col max-w-3xl mx-auto w-full">
          <div className="border-b border-[var(--border)] px-6 py-6">
            <button
              onClick={() => { setSelectedChallenge(null); setSolved(false); setAttempts(0); }}
              className="text-[13px] text-[var(--text-tertiary)] hover:text-[var(--text)] mb-4 transition-colors"
            >
              ← Back
            </button>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">Day {selectedDay}</span>
              <span className="text-[11px] text-[var(--text-tertiary)]">/</span>
              <span className="text-[11px] font-mono text-[var(--text-tertiary)]">{selectedChallenge.difficulty}</span>
            </div>
            <h1 className="font-display text-2xl font-semibold text-[var(--text)]">{selectedChallenge.title}</h1>
            <p className="text-[13px] text-[var(--text-secondary)] mt-2">{selectedChallenge.description}</p>
          </div>
          <div className="flex-1 min-h-0" style={{ height: 'calc(100vh - 240px)' }}>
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
        <div className="mb-10">
          <h1 className="font-display text-3xl font-semibold text-[var(--text)] mb-2">Archive</h1>
          <p className="text-sm text-[var(--text-secondary)]">Replay past daily challenges. Last 30 days.</p>
        </div>

        {pastDays.length === 0 ? (
          <div className="text-center py-16 border border-[var(--border)] rounded-xl">
            <p className="text-[var(--text-tertiary)] text-sm">No past challenges yet.</p>
            <p className="text-[var(--text-tertiary)] text-xs mt-1">Come back tomorrow.</p>
          </div>
        ) : (
          <div className="border border-[var(--border)] rounded-xl overflow-hidden divide-y divide-[var(--border)]">
            {pastDays.map(({ day, date, challenge, result }) => (
              <button
                key={day}
                onClick={() => { setSelectedChallenge(challenge); setSelectedDay(day); }}
                className="w-full text-left px-5 py-4 bg-[var(--bg-subtle)] hover:bg-[var(--surface)] transition-colors flex items-center gap-4 group"
              >
                <span className="text-sm font-mono text-[var(--text-tertiary)] tabular-nums w-8">
                  {day}
                </span>

                <div className="flex-1 min-w-0">
                  <span className="text-sm text-[var(--text)]">
                    {challenge.title}
                  </span>
                  <span className="text-[12px] text-[var(--text-tertiary)] ml-3">
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <span className="text-[11px] font-mono text-[var(--text-tertiary)]">
                  {challenge.difficulty}
                </span>

                {result?.won ? (
                  <span className="text-[11px] font-mono text-[var(--accent)] tabular-nums">
                    {result.attempts} att.
                  </span>
                ) : (
                  <span className="text-[var(--text-tertiary)] group-hover:text-[var(--text-secondary)] transition-colors text-sm">
                    →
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
