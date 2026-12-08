/**
 * Dashboard — main view with the pipeline input box + live progress + results.
 * This is the "command center" the user interacts with daily.
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Rocket, Globe2, Tag, Search, Layers } from 'lucide-react';
import PremiumCard from './ui/PremiumCard.jsx';
import Button from './ui/Button.jsx';
import AgentProgress from './AgentProgress.jsx';
import ResultViewer from './ResultViewer.jsx';
import { API } from '../lib/api.js';

export default function Dashboard({ config }) {
  const [form, setForm] = useState({
    niche: '',
    seed: '',
    country: 'US',
    articleCount: 1,
  });
  const [submitting, setSubmitting] = useState(false);
  const [jobId, setJobId] = useState(null);
  const [job, setJob] = useState(null);
  const [result, setResult] = useState(null);

  const countries = config?.countries || ['US', 'UK', 'CA', 'AU', 'IN'];

  // Poll job status every 3s while running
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
        if (!cancelled) {
          toast.error(err.message);
          setJobId(null);
        }
      }
    };
    poll();
    return () => { cancelled = true; };
  }, [jobId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.niche.trim() || !form.seed.trim()) {
      toast.error('Niche and seed keyword are required');
      return;
    }
    setSubmitting(true);
    setResult(null);
    setJob(null);
    const toastId = toast.loading('Queueing pipeline…');
    try {
      const res = await API.runPipeline(form);
      toast.success(res.message || 'Pipeline queued', { id: toastId });
      setJobId(res.jobId);
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-6"
      >
        <h2 className="text-3xl sm:text-4xl font-bold gradient-text">Launch a Content Pipeline</h2>
        <p className="text-dark-muted mt-2 text-sm">
          7 agents. 13 minutes. 1 fully-monetized, human-scored article.
        </p>
      </motion.div>

      {/* Input box */}
      <PremiumCard>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Niche */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                <Tag className="w-4 h-4 text-brand-400" /> Niche / Topic
              </label>
              <input
                type="text"
                value={form.niche}
                onChange={(e) => setForm({ ...form, niche: e.target.value })}
                placeholder="e.g. Mechanical Keyboards"
                className="input"
              />
            </div>

            {/* Seed keyword */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                <Search className="w-4 h-4 text-brand-400" /> Seed Keyword
              </label>
              <input
                type="text"
                value={form.seed}
                onChange={(e) => setForm({ ...form, seed: e.target.value })}
                placeholder="e.g. best keyboard for coding"
                className="input"
              />
            </div>

            {/* Country */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                <Globe2 className="w-4 h-4 text-brand-400" /> Country
              </label>
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="input"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Article count */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                <Layers className="w-4 h-4 text-brand-400" /> Articles in this run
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
            className="w-full !py-4 !text-base"
            disabled={!!jobId}
          >
            {jobId ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Pipeline running…
              </>
            ) : (
              <>
                <Rocket className="w-5 h-5" /> Run Pipeline
              </>
            )}
          </Button>
        </form>
      </PremiumCard>

      {/* Progress */}
      {job && <AgentProgress job={job} cost={result?.costToday} />}

      {/* Results */}
      {result && <ResultViewer result={result} />}
    </div>
  );
}
