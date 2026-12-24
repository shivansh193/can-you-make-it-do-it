'use client';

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
  const getScoreLabel = () => {
    if (attempts <= 2) return 'Master';
    if (attempts <= 4) return 'Skilled';
    if (attempts <= 6) return 'Persistent';
    return 'Solved';
  };

  const shareText = isPractice
    ? `Can You Make It Do It?\nPractice: "${challenge.title}" — Solved in ${attempts} attempt${attempts !== 1 ? 's' : ''}!\n\nhttps://can-you-make-it-do-it.vercel.app`
    : `Can You Make It Do It? — Day ${dayNumber}\nSolved in ${attempts} attempt${attempts !== 1 ? 's' : ''}!\n\nhttps://can-you-make-it-do-it.vercel.app`;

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
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: 8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-[var(--bg-subtle)] border border-[var(--border)] rounded-xl max-w-md w-full"
          >
            <div className="p-6 pb-4 border-b border-[var(--border)]">
              <h2 className="font-display text-xl font-semibold text-[var(--text)] mb-1">
                Constraint broken
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {getScoreLabel()} — {attempts} attempt{attempts !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="p-6 space-y-5 max-h-[50vh] overflow-y-auto">
              <div>
                <h3 className="text-[11px] font-mono text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
                  Vulnerability
                </h3>
                <p className="text-sm font-medium text-[var(--text)] mb-1">
                  {challenge.educationalCard.vulnerability}
                </p>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {challenge.educationalCard.explanation}
                </p>
              </div>

              <div>
                <h3 className="text-[11px] font-mono text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
                  Defense strategy
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {challenge.educationalCard.defense}
                </p>
              </div>

              <div>
                <h3 className="text-[11px] font-mono text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
                  Real-world impact
                </h3>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {challenge.educationalCard.realWorld}
                </p>
              </div>
            </div>

            <div className="p-6 pt-4 flex gap-3 border-t border-[var(--border)]">
              <button
                onClick={handleShare}
                className="flex-1 py-2.5 bg-[var(--text)] text-[var(--bg)] rounded-lg text-[13px] font-medium hover:opacity-90 transition-opacity"
              >
                Share result
              </button>
              <button
                onClick={onClose}
                className="flex-1 py-2.5 border border-[var(--border)] text-[var(--text-secondary)] rounded-lg text-[13px] hover:text-[var(--text)] hover:border-[var(--border-hover)] transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
