/**
 * ResultViewer — displays the returned summary from a completed pipeline.
 * Shows articles, pins, quality scores, and WordPress links.
 */
import { motion } from 'framer-motion';
import { ExternalLink, Image as ImageIcon, Sparkles } from 'lucide-react';
import PremiumCard from './ui/PremiumCard.jsx';

function StatusBadge({ status }) {
  const map = {
    approved:     'bg-neon-green/15 text-neon-green border-neon-green/30',
    needs_review: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
    rejected:     'bg-red-500/15 text-red-400 border-red-500/30',
    published:    'bg-brand-500/15 text-brand-400 border-brand-500/30',
  };
  return (
    <span className={`pill border ${map[status] || 'bg-dark-border text-dark-muted border-dark-border'}`}>
      {status?.replace('_', ' ')}
    </span>
  );
}

export default function ResultViewer({ result }) {
  if (!result) return null;
  const items = result.results || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-neon-purple" />
          Pipeline Results
        </h3>
        <span className="text-xs text-dark-muted">
          {items.length} article{items.length !== 1 ? 's' : ''} • ${(result.costToday || 0).toFixed(3)} spent
        </span>
      </div>

      {items.map((it, i) => (
        <PremiumCard key={i} delay={i * 0.05}>
          {it.error ? (
            <div className="text-sm text-red-400">❌ {it.keyword}: {it.error}</div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h4 className="text-base font-semibold text-white truncate">{it.title}</h4>
                  <p className="text-xs text-dark-muted mt-1">Keyword: {it.keyword}</p>
                </div>
                <StatusBadge status={it.status} />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-[10px] uppercase text-dark-muted">AI Score</p>
                  <p className="text-lg font-bold text-white">{it.aiScore?.toFixed(1) || '—'}%</p>
                </div>
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-[10px] uppercase text-dark-muted">Quality</p>
                  <p className="text-lg font-bold text-white">{it.qualityScore || '—'}/100</p>
                </div>
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-[10px] uppercase text-dark-muted">Pins</p>
                  <p className="text-lg font-bold text-white flex items-center gap-1">
                    <ImageIcon className="w-4 h-4 text-neon-pink" /> {it.pinsCount || 0}
                  </p>
                </div>
                <div className="bg-dark-bg/50 rounded-lg p-3">
                  <p className="text-[10px] uppercase text-dark-muted">WP</p>
                  <p className="text-xs font-bold text-white truncate">
                    {it.wp?.id ? `#${it.wp.id}` : 'Not published'}
                  </p>
                </div>
              </div>

              {it.wp?.link && (
                <a
                  href={it.wp.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-brand-400 hover:text-brand-300"
                >
                  View on WordPress <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </PremiumCard>
      ))}
    </div>
  );
}
