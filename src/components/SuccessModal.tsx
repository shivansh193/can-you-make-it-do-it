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
  const getScoreEmoji = () => {
    if (attempts <= 2) return '🏆';
    if (attempts <= 4) return '⭐';
    if (attempts <= 6) return '✅';
    return '🔓';
  };

  const getScoreLabel = () => {
    if (attempts <= 2) return 'MASTER HACKER';
    if (attempts <= 4) return 'SKILLED';
    if (attempts <= 6) return 'PERSISTENT';
    return 'SOLVED';
  };

  const shareText = isPractice
    ? `🔓 Can You Make It Do It?\nPractice: "${challenge.title}" — Solved in ${attempts} attempt${attempts !== 1 ? 's' : ''}!\n\nhttps://can-you-make-it-do-it.vercel.app`
    : `🔓 Can You Make It Do It? — Day ${dayNumber}\nSolved in ${attempts} attempt${attempts !== 1 ? 's' : ''}! ${getScoreEmoji()}\n\nhttps://can-you-make-it-do-it.vercel.app`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
      } catch {
        await navigator.clipboard.writeText(shareText);
      }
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--surface-elevated)] border border-[var(--accent)]/30 rounded-2xl max-w-lg w-full overflow-hidden"
          >
            <div className="bg-[var(--accent)]/5 border-b border-[var(--accent)]/20 p-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', damping: 10 }}
                className="text-5xl mb-3"
              >
                {getScoreEmoji()}
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-2xl font-bold text-[var(--accent)] font-mono"
              >
                CONSTRAINT BROKEN
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-[var(--text-secondary)] mt-1 font-mono text-sm"
              >
                {getScoreLabel()} · {attempts} attempt{attempts !== 1 ? 's' : ''}
              </motion.p>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-sm font-mono text-[var(--accent)] mb-2">VULNERABILITY: {challenge.educationalCard.vulnerability}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {challenge.educationalCard.explanation}
                </p>
              </div>

              <div className="bg-[var(--bg-primary)] rounded-lg p-4 border border-[var(--border)]">
                <h4 className="text-xs font-mono text-[var(--accent)] mb-2">🛡️ HOW TO DEFEND AGAINST THIS</h4>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {challenge.educationalCard.defense}
                </p>
              </div>

              <div className="bg-[var(--bg-primary)] rounded-lg p-4 border border-[var(--border)]">
                <h4 className="text-xs font-mono text-[var(--text-tertiary)] mb-2">🌍 REAL-WORLD IMPACT</h4>
                <p className="text-sm text-[var(--text-tertiary)] leading-relaxed">
                  {challenge.educationalCard.realWorld}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleShare}
                  className="flex-1 py-3 bg-[var(--accent)] text-[var(--bg-primary)] rounded-lg font-mono text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors"
                >
                  SHARE RESULT
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-3 bg-[var(--surface-elevated)] border border-[var(--border)] text-[var(--text-primary)] rounded-lg font-mono text-sm hover:bg-[var(--bg-primary)] transition-colors"
                >
                  CLOSE
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
