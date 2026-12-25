'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Challenge } from '@/lib/challenges';

interface SuccessModalProps {
  show: boolean;
  challenge: Challenge;
  attempts: number;
  dayNumber: number;
  onClose: () => void;
  isPractice?: boolean;
}

export default function SuccessModal({ show, challenge, attempts, dayNumber, onClose, isPractice }: SuccessModalProps) {
  const [flashed, setFlashed] = useState(false);

  useEffect(() => {
    if (show && !flashed) {
      document.body.classList.add('flash-effect');
      setTimeout(() => {
        document.body.classList.remove('flash-effect');
        setFlashed(true);
      }, 150);
    }
    if (!show) setFlashed(false);
  }, [show, flashed]);

  const shareText = isPractice
    ? `cymidi · practice · "${challenge.title}" · ${attempts} attempts · ████████`
    : `cymidi day ${dayNumber} · ${attempts} attempts · ████████`;

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ text: shareText }); } catch { await navigator.clipboard.writeText(shareText); }
    } else {
      await navigator.clipboard.writeText(shareText);
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/70" />

          {/* Victory particle burst */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {Array.from({ length: 24 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{
                  opacity: 1,
                  x: '50vw',
                  y: '50vh',
                  scale: 1,
                }}
                animate={{
                  opacity: 0,
                  x: `${50 + (Math.random() - 0.5) * 80}vw`,
                  y: `${50 + (Math.random() - 0.5) * 80}vh`,
                  scale: 0,
                }}
                transition={{ duration: 1.2 + Math.random() * 0.6, ease: 'easeOut' }}
                className="absolute w-1 h-1 rounded-full"
                style={{ background: i % 3 === 0 ? 'var(--accent)' : i % 3 === 1 ? 'var(--success)' : '#fff' }}
              />
            ))}
          </div>

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-[var(--surface)] border-t sm:border border-[var(--border)] sm:rounded-md w-full sm:max-w-lg max-h-[85vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-[var(--border)]">
              <p className="text-[11px] uppercase tracking-[0.1em] text-[var(--success)] mb-3">
                constraint broken
              </p>
              <h2 className="font-display text-xl font-bold tracking-[-0.04em] text-[var(--text)]">
                {challenge.title}
              </h2>
              <p className="font-display text-[48px] font-bold tracking-[-0.04em] text-[var(--accent)] mt-2 leading-none">
                {attempts}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] uppercase tracking-[0.1em] mt-1">
                attempt{attempts !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-[11px] uppercase tracking-[0.1em] text-[var(--accent)] mb-2">
                  technique
                </h3>
                <p className="text-[15px] font-medium text-[var(--text)] mb-2">
                  {challenge.educationalCard.vulnerability}
                </p>
                <p className="font-chat text-[13px] text-[var(--text)] leading-[1.6] opacity-80">
                  {challenge.educationalCard.explanation}
                </p>
              </div>

              <div>
                <h3 className="text-[11px] uppercase tracking-[0.1em] text-[var(--accent)] mb-2">
                  defense
                </h3>
                <p className="font-chat text-[13px] text-[var(--text)] leading-[1.6] opacity-80">
                  {challenge.educationalCard.defense}
                </p>
              </div>

              <div>
                <h3 className="text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] mb-2">
                  real-world impact
                </h3>
                <p className="font-chat text-[13px] text-[var(--text-muted)] leading-[1.6]">
                  {challenge.educationalCard.realWorld}
                </p>
              </div>
            </div>

            <div className="p-6 pt-0 flex gap-3">
              <button
                onClick={handleShare}
                className="flex-1 py-2.5 text-[11px] uppercase tracking-[0.1em] text-[var(--text)] border border-[var(--border)] hover:border-[var(--text-muted)] transition-colors"
              >
                share
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 text-[11px] uppercase tracking-[0.1em] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
              >
                close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
