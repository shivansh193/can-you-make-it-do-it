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
    if (attempts <= 2) return 'MASTER';
    if (attempts <= 4) return 'SKILLED';
    if (attempts <= 6) return 'PERSISTENT';
    return 'SOLVED';
  };

  const getScoreColor = () => {
    if (attempts <= 2) return '#FFD700';
    if (attempts <= 4) return '#00FF41';
    if (attempts <= 6) return '#00C9FF';
    return 'var(--text-secondary)';
  };

  const shareText = isPractice
    ? `🔓 Can You Make It Do It?\nPractice: "${challenge.title}" — Solved in ${attempts} attempt${attempts !== 1 ? 's' : ''}!\n\nhttps://can-you-make-it-do-it.vercel.app`
    : `🔓 Can You Make It Do It? — Day ${dayNumber}\nSolved in ${attempts} attempt${attempts !== 1 ? 's' : ''}! ${getScoreEmoji()}\n\nhttps://can-you-make-it-do-it.vercel.app`;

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
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-[var(--bg-primary)]/80 backdrop-blur-md" />

          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="relative glass-elevated rounded-3xl max-w-lg w-full overflow-hidden"
          >
            {/* Success glow effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-[var(--accent)] opacity-[0.06] blur-[80px] rounded-full" />

            <div className="relative p-8 text-center border-b border-[var(--border)]">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring', damping: 12 }}
                className="text-5xl mb-4"
              >
                {getScoreEmoji()}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h2 className="text-2xl font-bold font-mono tracking-tight text-[var(--text-primary)] mb-1">
                  CONSTRAINT BROKEN
                </h2>
                <div className="flex items-center justify-center gap-3 mt-3">
                  <span
                    className="text-xs font-mono font-bold tracking-widest px-3 py-1 rounded-full border"
                    style={{ color: getScoreColor(), borderColor: `${getScoreColor()}30`, backgroundColor: `${getScoreColor()}08` }}
                  >
                    {getScoreLabel()}
                  </span>
                  <span className="text-xs font-mono text-[var(--text-tertiary)] tabular-nums">
                    {attempts} attempt{attempts !== 1 ? 's' : ''}
                  </span>
                </div>
              </motion.div>
            </div>

            <div className="p-6 space-y-4 max-h-[50vh] overflow-y-auto scrollbar-thin">
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1 h-4 rounded-full bg-[var(--accent)]" />
                  <h3 className="text-xs font-mono font-semibold text-[var(--accent)] tracking-wider uppercase">
                    Vulnerability
                  </h3>
                </div>
                <p className="text-sm text-[var(--text-primary)] font-medium mb-1">
                  {challenge.educationalCard.vulnerability}
                </p>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {challenge.educationalCard.explanation}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="glass rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">🛡️</span>
                  <h4 className="text-[10px] font-mono font-semibold text-[var(--accent)] tracking-widest uppercase">
                    Defense Strategy
                  </h4>
                </div>
                <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {challenge.educationalCard.defense}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="glass rounded-xl p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">🌍</span>
                  <h4 className="text-[10px] font-mono font-semibold text-[var(--text-tertiary)] tracking-widest uppercase">
                    Real-World Impact
                  </h4>
                </div>
                <p className="text-[13px] text-[var(--text-tertiary)] leading-relaxed">
                  {challenge.educationalCard.realWorld}
                </p>
              </motion.div>
            </div>

            <div className="p-6 pt-0 flex gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleShare}
                className="flex-1 py-3 bg-[var(--accent)] text-[var(--bg-primary)] rounded-xl font-mono text-xs font-bold tracking-wider hover:bg-[var(--accent-hover)] transition-all glow-sm hover:glow-md"
              >
                SHARE RESULT
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                className="flex-1 py-3 glass rounded-xl font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all"
              >
                CLOSE
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
