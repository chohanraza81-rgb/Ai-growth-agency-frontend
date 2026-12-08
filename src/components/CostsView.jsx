/**
 * CostsView — API spend breakdown by service.
 */
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { DollarSign, TrendingUp } from 'lucide-react';
import PremiumCard from './ui/PremiumCard.jsx';
import { API } from '../lib/api.js';

export default function CostsView({ liveCost }) {
  const [costs, setCosts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setCosts(await API.costs());
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="text-center py-12 text-dark-muted">Loading…</div>;

  const data = costs || liveCost || { today: 0, total: 0, byService: {}, calls: 0 };
  const services = Object.entries(data.byService || {}).sort((a, b) => b[1] - a[1]);
  const maxCost = Math.max(...services.map(([, v]) => v), 0.01);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-neon-green" /> API Costs
        </h2>
        <p className="text-dark-muted text-sm mt-1">Real-time spend across all services.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <PremiumCard>
          <p className="text-[10px] uppercase text-dark-muted mb-1">Today</p>
          <p className="text-3xl font-bold text-white">${(data.today || 0).toFixed(3)}</p>
        </PremiumCard>
        <PremiumCard delay={0.05}>
          <p className="text-[10px] uppercase text-dark-muted mb-1">All-time</p>
          <p className="text-3xl font-bold text-white">${(data.total || 0).toFixed(3)}</p>
        </PremiumCard>
        <PremiumCard delay={0.1}>
          <p className="text-[10px] uppercase text-dark-muted mb-1">API Calls</p>
          <p className="text-3xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-400" /> {data.calls || 0}
          </p>
        </PremiumCard>
      </div>

      <PremiumCard>
        <h3 className="text-sm font-semibold text-white mb-4">By Service</h3>
        {services.length === 0 ? (
          <p className="text-sm text-dark-muted">No API calls yet.</p>
        ) : (
          <div className="space-y-3">
            {services.map(([name, cost]) => (
              <div key={name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300 capitalize">{name}</span>
                  <span className="text-white font-mono">${cost.toFixed(4)}</span>
                </div>
                <div className="h-1.5 bg-dark-border rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-neon-purple"
                    style={{ width: `${(cost / maxCost) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </PremiumCard>
    </div>
  );
}
