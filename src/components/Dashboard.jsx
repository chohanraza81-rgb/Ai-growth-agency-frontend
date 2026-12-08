/**
 * Dashboard — Premium input box + live progress + connection-aware UX.
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Rocket, Globe2, Tag, Search, Layers, Zap, Loader2, Sparkles } from 'lucide-react';
import PremiumCard from './ui/PremiumCard.jsx';
import Button from './ui/Button.jsx';
import AgentProgress from './AgentProgress.jsx';
import ResultViewer from './ResultViewer.jsx';
import { API } from '../lib/api.js';

const QUICK_TEMPLATES = [
  { niche: 'Mechanical Keyboards', seed: 'best keyboard for coding', country: 'US' },
  { niche: 'Budget Earbuds',       seed: 'best earbuds under 50',     country: 'US' },
  { niche: 'Dashcams',             seed: 'best dashcam under 100',     country: 'UK' },
  { niche: 'Home Office',          seed: 'small desk setup ideas',     country: 'CA' },
];

export default function Dashboard({ config, connection }) {
  const [form, setForm] = useState({ niche: '', seed: '', country: 'US', articleCount: 1 });
  const [submitting, setSubmitting] = useState(false);
  const [jobId, setJobId] = useState(null);
  const [job, setJob] = useState(null);
  const [result, setResult] = useState(null);

  const offline = connection?.backend === false || connection?.wifi === false;

  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const j = await API.jobStatus('pipeline', jobId);
        if (cancelled) return;
        setJob(j);
        if (j.state === 'completed') {
          setResult(j.result);
          toast.success('Pipeline complete 🎉');
          setJobId(null);
        } else if (j.state === 'failed') {
          toast.error(j.failedReason || 'Pipeline failed');
          setJobId(null);
        } else {
          setTimeout(poll, 3000);
        }
      } catch (err) {
        if (!cancelled) { toast.error(err.message); setJobId(null); }
      }
    };
    poll();
    return () => { cancelled = true; };
  }, [jobId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.niche.trim() || !form.seed.trim()) return toast.error('Niche and seed keyword are required');
    if (offline) return toast.error('Backend is offline — reconnect karein');
    setSubmitting(true); setResult(null); setJob(null);
    const tid = toast.loading('Queueing pipeline…');
    try {
      const res = await API.runPipeline(form);
      toast.success(res.message || 'Pipeline queued', { id: tid });
      setJobId(res.jobId);
    } catch (err) {
      toast.error(err.message, { id: tid });
    } finally { setSubmitting(false); }
  };

  const applyTemplate = (t) => {
    setForm({ ...t, articleCount: 1 });
    toast.success(`Template loaded: ${t.niche}`);
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center py-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-[11px] font-semibold mb-4">
          <Sparkles className="w-3 h-3" /> 9-Agent Content Engine
        </div>
        <h2 className="text-4xl sm:text-5xl font-bold gradient-text tracking-tight">
          Launch a Content Pipeline
        </h2>
        <p className="text-dark-muted mt-3 text-sm max-w-xl mx-auto">
          9 agents. 13 minutes. 1 fully-monetized, human-scored, GEO-tracked article — delivered to WordPress.
        </p>
      </motion.div>

      {/* Quick templates */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="text-[11px] text-dark-muted uppercase tracking-wider">Quick start:</span>
        {QUICK_TEMPLATES.map((t) => (
          <button
            key={t.niche}
            onClick={() => applyTemplate(t)}
            className="pill bg-dark-card/60 hover:bg-brand-500/10 border border-dark-border hover:border-brand-500/40 text-gray-300 hover:text-white transition-all"
          >
            <Zap className="w-3 h-3" /> {t.niche}
          </button>
        ))}
      </div>

      {/* Offline banner */}
      {offline && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-300 flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          {connection?.wifi === false
            ? 'Internet disconnected — please check your connection.'
            : 'Backend offline — reconnect before running the pipeline.'}
        </motion.div>
      )}

      {/* Input box */}
      <PremiumCard accent="brand">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                <Tag className="w-3.5 h-3.5 text-brand-400" /> Niche / Topic
              </label>
              <input
                type="text"
                value={form.niche}
                onChange={(e) => setForm({ ...form, niche: e.target.value })}
                placeholder="e.g. Mechanical Keyboards"
                className="input"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                <Search className="w-3.5 h-3.5 text-brand-400" /> Seed Keyword
              </label>
              <input
                type="text"
                value={form.seed}
                onChange={(e) => setForm({ ...form, seed: e.target.value })}
                placeholder="e.g. best keyboard for coding"
                className="input"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                <Globe2 className="w-3.5 h-3.5 text-brand-400" /> Country
              </label>
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="input"
              >
                {(config?.countries || ['US', 'UK', 'CA', 'AU', 'IN']).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                <Layers className="w-3.5 h-3.5 text-brand-400" /> Articles in this run
              </label>
              <select
                value={form.articleCount}
                onChange={(e) => setForm({ ...form, articleCount: Number(e.target.value) })}
                className="input"
              >
                {[1, 2, 3, 5, 10].map((n) => (
                  <option key={n} value={n}>{n} article{n > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
          </div>

          <Button
            type="submit"
            loading={submitting}
            disabled={!!jobId || offline}
            className="w-full !py-4 !text-base"
          >
            {jobId ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Pipeline running…</>
            ) : (
              <><Rocket className="w-5 h-5" /> Run Pipeline</>
            )}
          </Button>
        </form>
      </PremiumCard>

      {job && <AgentProgress job={job} cost={result?.costToday} />}
      {result && <ResultViewer result={result} />}
    </div>
  );
}
