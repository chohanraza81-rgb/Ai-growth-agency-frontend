/**
 * App — wire up connection hook, tabs, cost polling, toasts.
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
import { useConnectionStatus } from './hooks/useConnectionStatus.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [config, setConfig] = useState(null);
  const [cost, setCost] = useState({ today: 0, total: 0, byService: {}, calls: 0 });
  const connection = useConnectionStatus(API_URL);

  // Fetch config once backend is reachable
  useEffect(() => {
    if (connection.backend !== true) return;
    (async () => {
      try {
        setConfig(await API.config());
      } catch (err) {
        // Silent — health hook already tells us if backend is down
      }
    })();
  }, [connection.backend]);

  // Poll cost every 30s when backend is live
  useEffect(() => {
    if (connection.backend !== true) return;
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
  }, [connection.backend]);

  // Global offline banner (only when backend goes down)
  useEffect(() => {
    if (connection.backend === false && connection.consecutiveFails === 2) {
      toast.error('Backend offline — retrying…', { id: 'backend-offline', duration: 5000 });
    }
  }, [connection.consecutiveFails, connection.backend]);

  return (
    <div className="min-h-screen relative">
      {/* Aurora background layers */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-brand-500/10 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-neon-purple/10 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-neon-cyan/5 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)',
          }}
        />
      </div>

      <TopBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        costToday={cost.today}
        connection={connection}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <Dashboard config={config} connection={connection} />}
        {activeTab === 'history'   && <HistoryView />}
        {activeTab === 'backlinks' && <BacklinksView config={config} />}
        {activeTab === 'adsense'   && <AdSenseView />}
        {activeTab === 'costs'     && <CostsView liveCost={cost} />}
      </main>
      <ToastProvider />
    </div>
  );
}
