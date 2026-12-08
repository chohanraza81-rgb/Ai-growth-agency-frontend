/**
 * AdSenseView — run AdSense readiness audit and view checklist.
 */
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ShieldCheck, ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import PremiumCard from './ui/PremiumCard.jsx';
import Button from './ui/Button.jsx';
import { API } from '../lib/api.js';

export default function AdSenseView() {
  const [siteUrl, setSiteUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleRun = async (e) => {
    e.preventDefault();
    if (!siteUrl.trim()) return toast.error('Site URL required');
    setLoading(true);
    setResult(null);
    const tid = toast.loading('Auditing site…');
    try {
      const res = await API.runAgent('adsenseAudit', { siteUrl });
      const poll = async () => {
        const j = await API.jobStatus('single-agent', res.jobId);
        if (j.state === 'completed') {
          setResult(j.result);
          toast.success(`Score: ${j.result?.score}/100`, { id: tid });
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
          <ShieldCheck className="w-6 h-6 text-neon-green" /> AdSense Readiness
        </h2>
        <p className="text-dark-muted text-sm mt-1">
          2026-compliant audit — check if your site can pass AdSense approval.
        </p>
      </div>

      <PremiumCard>
        <form onSubmit={handleRun} className="flex gap-3 flex-col sm:flex-row">
          <input
            type="url"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            placeholder="https://yourblog.com"
            className="input flex-1"
          />
          <Button type="submit" loading={loading}>
            <ShieldAlert className="w-4 h-4" /> Run Audit
          </Button>
        </form>
      </PremiumCard>

      {result && (
        <>
          <PremiumCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Overall Score</h3>
              <span
                className={`text-2xl font-bold ${
                  result.score >= 85 ? 'text-neon-green' : result.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                }`}
              >
                {result.score}/100
              </span>
            </div>
            <div className="h-2 bg-dark-border rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  result.readyToApply ? 'bg-neon-green' : 'bg-yellow-400'
                }`}
                style={{ width: `${result.score}%` }}
              />
            </div>
            <p className="text-xs mt-3 text-dark-muted">
              {result.readyToApply ? '✅ Ready to apply for AdSense' : '⚠️ Fix critical items first'}
            </p>
          </PremiumCard>

          <PremiumCard>
            <h3 className="text-sm font-semibold text-white mb-3">Checklist</h3>
            <div className="space-y-2">
              {(result.checks || []).map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-dark-bg/50 rounded-lg p-3"
                >
                  <span className="text-sm text-gray-300">{c.name}</span>
                  {c.pass ? (
                    <CheckCircle2 className="w-4 h-4 text-neon-green" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400" />
                  )}
                </div>
              ))}
            </div>
          </PremiumCard>

          {result.nextActions?.length > 0 && (
            <PremiumCard>
              <h3 className="text-sm font-semibold text-white mb-3">Next actions</h3>
              <ul className="space-y-1 text-sm text-yellow-300">
                {result.nextActions.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </PremiumCard>
          )}
        </>
      )}
    </div>
  );
}
