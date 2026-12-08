/**
 * BacklinksView — manually trigger Backlink Agent + display results.
 */
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link2, Search, ExternalLink } from 'lucide-react';
import PremiumCard from './ui/PremiumCard.jsx';
import Button from './ui/Button.jsx';
import { API } from '../lib/api.js';

export default function BacklinksView({ config }) {
  const [form, setForm] = useState({ keyword: '', country: 'US', competitors: [] });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.keyword.trim()) {
      toast.error('Keyword is required');
      return;
    }
    setLoading(true);
    setResult(null);
    const tid = toast.loading('Running backlink discovery…');
    try {
      const res = await API.runAgent('backlink', form);
      // Poll job status until done
      const poll = async () => {
        const j = await API.jobStatus('single-agent', res.jobId);
        if (j.state === 'completed') {
          setResult(j.result);
          toast.success(`Found ${j.result?.summary?.total || 0} opportunities`, { id: tid });
        } else if (j.state === 'failed') {
          toast.error(j.failedReason, { id: tid });
        } else {
          setTimeout(poll, 2000);
        }
      };
      poll();
    } catch (err) {
      toast.error(err.message, { id: tid });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Link2 className="w-6 h-6 text-brand-400" /> Backlink Opportunities
        </h2>
        <p className="text-dark-muted text-sm mt-1">
          Discover which domains link to competitors but not you.
        </p>
      </div>

      <PremiumCard>
        <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-gray-300 mb-2 block">Keyword</label>
            <input
              type="text"
              value={form.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
              placeholder="e.g. best keyboard for coding"
              className="input"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-300 mb-2 block">Country</label>
            <select
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="input"
            >
              {(config?.countries || ['US']).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <Button type="submit" loading={loading} className="md:col-span-3">
            <Search className="w-4 h-4" /> Find Opportunities
          </Button>
        </form>
      </PremiumCard>

      {result && (
        <>
          <PremiumCard>
            <h3 className="text-sm font-semibold text-white mb-3">Competitors analyzed</h3>
            <div className="flex flex-wrap gap-2">
              {(result.competitorDomains || []).map((d) => (
                <span key={d} className="pill bg-dark-bg/60 border border-dark-border text-gray-300">
                  {d}
                </span>
              ))}
            </div>
          </PremiumCard>

          <PremiumCard>
            <h3 className="text-sm font-semibold text-white mb-3">
              High Authority Targets ({result.highAuthority?.length || 0})
            </h3>
            <div className="space-y-2">
              {(result.highAuthority || []).map((o, i) => (
                <div key={i} className="bg-dark-bg/50 rounded-lg p-3 flex justify-between items-center gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{o.domain}</p>
                    <p className="text-xs text-dark-muted">
                      Rank {o.rank} • {o.backlinks} links • {o.competitorsUsing} competitor(s) using
                    </p>
                  </div>
                  <a
                    href={`https://${o.domain}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-400 hover:text-brand-300"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </PremiumCard>
        </>
      )}
    </div>
  );
}
