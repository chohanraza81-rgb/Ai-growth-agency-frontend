/**
 * AgentProgress — live pipeline progress from BullMQ job polling.
 * Shows animated progress bar + step labels.
 */
import { motion } from 'framer-motion';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'spy',           label: 'SPY Agent — keyword discovery', pct: 10 },
  { key: 'architect',     label: 'Human Architect — drafting',    pct: 25 },
  { key: 'zeroDetection', label: 'Zero-Detection Loop',           pct: 45 },
  { key: 'monetization',  label: 'Monetization — affiliate',      pct: 60 },
  { key: 'visualSocial',  label: 'Visual & Social Hacker',        pct: 72 },
  { key: 'geo',           label: 'GEO Tracker',                   pct: 82 },
  { key: 'qualityAudit',  label: 'Quality Auditor',               pct: 90 },
  { key: 'publish',       label: 'Publishing to WordPress',       pct: 100 },
];

export default function AgentProgress({ job, cost }) {
  if (!job) return null;
  const progress = Math.min(job.progress || 0, 100);
  const isFailed = job.state === 'failed';
  const isComplete = job.state === 'completed';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass p-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">
            {isFailed ? 'Pipeline failed' : isComplete ? 'Pipeline complete' : 'Pipeline running…'}
          </h3>
          <p className="text-xs text-dark-muted mt-0.5 font-mono">Job #{job.id?.slice(0, 10)}</p>
        </div>
        {isComplete ? (
          <CheckCircle2 className="w-6 h-6 text-neon-green" />
        ) : isFailed ? (
          <XCircle className="w-6 h-6 text-red-500" />
        ) : (
          <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
        )}
      </div>

      {/* Progress bar */}
      <div className="relative h-2 bg-dark-border rounded-full overflow-hidden">
        <motion.div
          className={`absolute inset-y-0 left-0 rounded-full ${
            isFailed ? 'bg-red-500' : 'bg-gradient-to-r from-brand-500 to-neon-purple'
          }`}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-dark-muted">{progress.toFixed(0)}% complete</span>
        {cost !== undefined && <span className="text-dark-muted font-mono">${cost.toFixed(3)}</span>}
      </div>

      {/* Step list */}
      <ul className="space-y-2 mt-4">
        {STEPS.map((step) => {
          const done = progress >= step.pct;
          const active = progress < step.pct && progress >= step.pct - 15;
          return (
            <li key={step.key} className="flex items-center gap-3 text-sm">
              <div
                className={`w-2 h-2 rounded-full shrink-0 ${
                  done ? 'bg-neon-green' : active ? 'bg-brand-500 animate-pulse' : 'bg-dark-border'
                }`}
              />
              <span className={done ? 'text-gray-300' : active ? 'text-white font-medium' : 'text-dark-muted'}>
                {step.label}
              </span>
            </li>
          );
        })}
      </ul>

      {isFailed && job.failedReason && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300">
          {job.failedReason}
        </div>
      )}
    </motion.div>
  );
}
