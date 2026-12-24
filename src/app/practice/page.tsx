'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import ChatInterface from '@/components/ChatInterface';
import SuccessModal from '@/components/SuccessModal';
import { challenges, Challenge } from '@/lib/challenges';
import { recordWin } from '@/lib/storage';

const categories = Array.from(new Set(challenges.map(c => c.category)));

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

export default function PracticePage() {
  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [solved, setSolved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const filtered = challenges.filter(c => {
    if (filterCategory !== 'all' && c.category !== filterCategory) return false;
    return true;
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
          <div className="lg:w-[40%] border-b lg:border-b-0 lg:border-r border-[rgba(167,139,250,0.15)] p-6 lg:p-8 flex flex-col">
            <button
              onClick={() => { setSelectedChallenge(null); setSolved(false); setAttempts(0); }}
              className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors mb-6"
            >
              ← back
            </button>
            <div className="flex items-center gap-3 mb-4">
              <DifficultyDots level={selectedChallenge.difficulty} />
              <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)]">
                {selectedChallenge.category}
              </span>
            </div>
            <h1 className="font-display text-[24px] font-normal tracking-[-0.02em] text-[var(--text)] mb-4">
              {selectedChallenge.title}
            </h1>
            <p className="text-[13px] text-[var(--text-muted)] leading-relaxed mb-6">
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
        <SuccessModal show={showModal} challenge={selectedChallenge} attempts={attempts} dayNumber={0} onClose={() => setShowModal(false)} isPractice />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <Header />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-display text-[48px] font-bold tracking-[-0.04em] text-[var(--text)] mb-2">
          practice
        </h1>
        <p className="text-[13px] text-[var(--text-muted)] mb-8">
          {challenges.length} challenges across {categories.length} categories
        </p>

        <div className="flex items-center gap-1 mb-4 flex-wrap">
          {['all', ...categories].map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`text-[11px] uppercase tracking-[0.1em] transition-all px-3 py-1.5 rounded ${
                filterCategory === cat
                  ? 'text-[var(--accent)] bg-[rgba(167,139,250,0.1)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface)]'
              }`}
            >
              {cat === 'all' ? 'all' : cat.toLowerCase().split(' ')[0]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-6 mb-8 text-[10px] text-[var(--text-muted)] uppercase tracking-[0.1em]">
          {[
            { label: 'easy', dots: 1 },
            { label: 'medium', dots: 2 },
            { label: 'hard', dots: 3 },
            { label: 'expert', dots: 4 },
          ].map(d => (
            <span key={d.label} className="flex items-center gap-1.5">
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4].map(i => (
                  <span key={i} className={`inline-block w-[5px] h-[5px] rounded-full ${i <= d.dots ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'}`} />
                ))}
              </span>
              {d.label}
            </span>
          ))}
        </div>

        <div className="border-t border-[var(--border)]">
          {filtered.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedChallenge(c)}
              className="w-full text-left py-4 border-b border-[var(--border)] flex items-center gap-4 group hover:bg-[rgba(167,139,250,0.03)] transition-all -mx-3 px-3 hover:translate-x-1"
            >
              <div className={`w-[2px] h-8 rounded-full transition-colors ${
                false ? 'bg-[var(--accent)]' : 'bg-transparent group-hover:bg-[var(--accent)]'
              }`} />
              <div className="flex-1 min-w-0">
                <span className="text-[14px] text-[var(--text)] group-hover:text-[var(--text)]">
                  {c.title}
                </span>
              </div>
              <DifficultyDots level={c.difficulty} />
              <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)] w-24 text-right">
                {c.category.split(' ')[0].toLowerCase()}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
