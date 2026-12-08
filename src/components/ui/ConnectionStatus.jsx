/**
 * ConnectionStatus — TopBar indicator + expandable popover
 * ─────────────────────────────────────────────────────────────
 * Compact pill:
 *   🟢 LIVE    — wifi + backend both OK
 *   🟡 DEGRADED — backend slow or fails intermittent
 *   🔴 OFFLINE  — wifi or backend down
 *   ⚪ CHECKING — polling in progress
 *
 * Click pill → expand popover with WiFi, Backend, Latency, Last check.
 */
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wifi, WifiOff, Server, ServerOff, RefreshCw, Activity, Clock } from 'lucide-react';

function getOverallState({ wifi, backend, consecutiveFails, checking }) {
  if (!wifi) return 'offline';
  if (backend === false && consecutiveFails >= 2) return 'offline';
  if (backend === false) return 'degraded';
  if (checking && backend === null) return 'checking';
  if (backend === true) return 'live';
  return 'checking';
}

const STATE_META = {
  live: {
    label: 'LIVE',
    dot: 'bg-neon-green',
    text: 'text-neon-green',
    ring: 'ring-neon-green/30',
    bg: 'bg-neon-green/10',
    border: 'border-neon-green/30',
    glow: 'shadow-[0_0_20px_-2px_rgba(16,185,129,0.4)]',
  },
  degraded: {
    label: 'DEGRADED',
    dot: 'bg-yellow-400',
    text: 'text-yellow-400',
    ring: 'ring-yellow-400/30',
    bg: 'bg-yellow-400/10',
    border: 'border-yellow-400/30',
    glow: 'shadow-[0_0_20px_-2px_rgba(250,204,21,0.4)]',
  },
  offline: {
    label: 'OFFLINE',
    dot: 'bg-red-500',
    text: 'text-red-400',
    ring: 'ring-red-500/30',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    glow: 'shadow-[0_0_20px_-2px_rgba(239,68,68,0.4)]',
  },
  checking: {
    label: 'CHECKING',
    dot: 'bg-brand-400',
    text: 'text-brand-400',
    ring: 'ring-brand-400/30',
    bg: 'bg-brand-400/10',
    border: 'border-brand-400/30',
    glow: 'shadow-[0_0_20px_-2px_rgba(99,102,241,0.4)]',
  },
};

function timeAgo(ts) {
  if (!ts) return '—';
  const seconds = Math.floor((Date.now() - ts) / 1000);
  if (seconds < 3) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export default function ConnectionStatus({ status }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const overall = getOverallState(status);
  const meta = STATE_META[overall];

  // Close popover on click-outside
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Refresh "X ago" label every 5s
  const [, forceTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative" ref={ref}>
      {/* Compact pill */}
      <button
        onClick={() => setOpen((o) => !o)}
        className={`
          relative flex items-center gap-2 px-3 py-1.5 rounded-full
          backdrop-blur-xl border transition-all duration-300
          ${meta.bg} ${meta.border} ${meta.glow}
          hover:scale-[1.02] active:scale-[0.98]
        `}
        title="Connection status"
      >
        {/* Animated dot */}
        <span className="relative flex h-2 w-2">
          {overall === 'live' && (
            <span className={`absolute inline-flex h-full w-full rounded-full ${meta.dot} opacity-60 animate-ping`} />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${meta.dot}`} />
        </span>

        <span className={`text-[10px] font-bold tracking-wider ${meta.text}`}>{meta.label}</span>

        {/* Latency badge */}
        {status.latency !== null && overall === 'live' && (
          <span className="text-[10px] font-mono text-dark-muted">{status.latency}ms</span>
        )}

        {/* Checking spinner */}
        {status.checking && overall === 'checking' && (
          <RefreshCw className="w-3 h-3 text-brand-400 animate-spin" />
        )}
      </button>

      {/* Popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="
              absolute right-0 top-full mt-2 w-72
              glass-strong p-4 z-50
              origin-top-right
            "
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-semibold text-white uppercase tracking-wider">System Status</h4>
              <button
                onClick={status.refresh}
                disabled={status.checking}
                className="text-dark-muted hover:text-white transition-colors disabled:opacity-50"
                title="Refresh now"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${status.checking ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="space-y-2.5">
              {/* WiFi row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {status.wifi ? (
                    <Wifi className="w-3.5 h-3.5 text-neon-green" />
                  ) : (
                    <WifiOff className="w-3.5 h-3.5 text-red-400" />
                  )}
                  <span className="text-xs text-gray-300">Network</span>
                </div>
                <span className={`text-[10px] font-bold uppercase ${status.wifi ? 'text-neon-green' : 'text-red-400'}`}>
                  {status.wifi ? 'Connected' : 'Disconnected'}
                </span>
              </div>

              {/* Backend row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {status.backend === true ? (
                    <Server className="w-3.5 h-3.5 text-neon-green" />
                  ) : status.backend === false ? (
                    <ServerOff className="w-3.5 h-3.5 text-red-400" />
                  ) : (
                    <Server className="w-3.5 h-3.5 text-brand-400 animate-pulse" />
                  )}
                  <span className="text-xs text-gray-300">Backend API</span>
                </div>
                <span
                  className={`text-[10px] font-bold uppercase ${
                    status.backend === true
                      ? 'text-neon-green'
                      : status.backend === false
                      ? 'text-red-400'
                      : 'text-brand-400'
                  }`}
                >
                  {status.backend === true ? 'Live' : status.backend === false ? 'Down' : 'Checking'}
                </span>
              </div>

              {/* Latency row */}
              {status.latency !== null && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-brand-400" />
                    <span className="text-xs text-gray-300">Latency</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold ${
                      status.latency < 200
                        ? 'text-neon-green'
                        : status.latency < 800
                        ? 'text-yellow-400'
                        : 'text-red-400'
                    }`}
                  >
                    {status.latency} ms
                  </span>
                </div>
              )}

              {/* Last checked */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-dark-muted" />
                  <span className="text-xs text-gray-300">Last check</span>
                </div>
                <span className="text-[10px] text-dark-muted">{timeAgo(status.lastChecked)}</span>
              </div>
            </div>

            {/* Consecutive failures warning */}
            {status.consecutiveFails > 0 && (
              <div className="mt-3 pt-3 border-t border-dark-border/60">
                <p className="text-[10px] text-red-400">
                  ⚠️ {status.consecutiveFails} consecutive failed check{status.consecutiveFails > 1 ? 's' : ''}
                </p>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-dark-border/60 text-[10px] text-dark-muted">
              Auto-refreshes every 15s
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
