/**
 * HistoryView — table of completed + failed jobs from BullMQ.
 */
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import PremiumCard from './ui/PremiumCard.jsx';
import { API } from '../lib/api.js';

export default function HistoryView() {
  const [data, setData] = useState({ completed: [], failed: [], active: [], waiting: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setData(await API.jobs());
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="text-center py-12 text-dark-muted">Loading…</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">History</h2>
        <p className="text-dark-muted text-sm mt-1">
          {data.completed.length} completed • {data.failed.length} failed • {data.waiting} waiting
        </p>
      </div>

      {/* Completed */}
      <PremiumCard>
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-neon-green" /> Completed
        </h3>
        {data.completed.length === 0 ? (
          <p className="text-sm text-dark-muted">No completed jobs yet.</p>
        ) : (
          <div className="space-y-2">
            {data.completed.map((j) => (
              <div key={j.id} className="bg-dark-bg/50 rounded-lg p-3 flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {j.data?.niche} — {j.data?.seed}
                  </p>
                  <p className="text-xs text-dark-muted mt-0.5">
                    {j.data?.country} • {j.result?.articlesProcessed || 0} articles • $
                    {(j.result?.costToday || 0).toFixed(3)}
                  </p>
                </div>
                <span className="text-[10px] text-dark-muted shrink-0">
                  {j.ts ? new Date(j.ts).toLocaleString() : '—'}
                </span>
              </div>
            ))}
          </div>
        )}
      </PremiumCard>

      {/* Failed */}
      <PremiumCard>
        <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <XCircle className="w-4 h-4 text-red-500" /> Failed
        </h3>
        {data.failed.length === 0 ? (
          <p className="text-sm text-dark-muted">No failures. Nice.</p>
        ) : (
          <div className="space-y-2">
            {data.failed.map((j) => (
              <div key={j.id} className="bg-red-500/5 border border-red-500/20 rounded-lg p-3">
                <p className="text-sm text-red-300 truncate">{j.data?.seed}</p>
                <p className="text-xs text-red-400/70 mt-0.5">{j.reason}</p>
              </div>
            ))}
          </div>
        )}
      </PremiumCard>

      {/* Active */}
      {data.active.length > 0 && (
        <PremiumCard>
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-400 animate-pulse" /> Running now
          </h3>
          {data.active.map((j) => (
            <div key={j.id} className="bg-brand-500/5 border border-brand-500/20 rounded-lg p-3">
              <p className="text-sm text-white">{j.data?.niche}</p>
              <div className="mt-2 h-1 bg-dark-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-500 transition-all"
                  style={{ width: `${j.progress || 0}%` }}
                />
              </div>
            </div>
          ))}
        </PremiumCard>
      )}
    </div>
  );
}
