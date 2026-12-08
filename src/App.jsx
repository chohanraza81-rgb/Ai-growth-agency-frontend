/**
 * App — root component. Handles:
 *   - Tab switching (Dashboard / History / Backlinks / AdSense / Costs)
 *   - Global config fetch (countries, agents)
 *   - Cost polling every 30s
 *   - Toast provider mount
 */
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import TopBar from './components/layout/TopBar.jsx';
import Dashboard from './components/Dashboard.jsx';
import HistoryView from './components/HistoryView.jsx';
import BacklinksView from './components/BacklinksView.jsx';
import AdSenseView from './components/AdSenseView.jsx';
import CostsView from './components/CostsView.jsx';
import { ToastProvider } from './components/ui/ToastProvider.jsx';
import { API } from './lib/api.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [config, setConfig] = useState(null);
  const [cost, setCost] = useState({ today: 0, total: 0, byService: {}, calls: 0 });

  // Fetch config once
  useEffect(() => {
    (async () => {
      try {
        setConfig(await API.config());
      } catch (err) {
        toast.error(`Backend unreachable: ${err.message}`);
      }
    })();
  }, []);

  // Poll cost every 30s
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        const c = await API.costs();
        if (!cancelled) setCost(c);
      } catch { /* silent */ }
    };
    poll();
    const t = setInterval(poll, 30000);
    return () => { cancelled = true; clearInterval(t); };
  }, []);

  return (
    <div className="min-h-screen">
      <TopBar activeTab={activeTab} setActiveTab={setActiveTab} costToday={cost.today} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <Dashboard config={config} />}
        {activeTab === 'history'   && <HistoryView />}
        {activeTab === 'backlinks' && <BacklinksView config={config} />}
        {activeTab === 'adsense'   && <AdSenseView />}
        {activeTab === 'costs'     && <CostsView liveCost={cost} />}
      </main>
      <ToastProvider />
    </div>
  );
}
