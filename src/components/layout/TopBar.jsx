/**
 * TopBar — Modern nav with brand + tabs + connection status + cost pill
 */
import { motion } from 'framer-motion';
import { Zap, LayoutDashboard, History, Link2, ShieldCheck, DollarSign } from 'lucide-react';
import ConnectionStatus from '../ui/ConnectionStatus.jsx';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'history',   label: 'History',   icon: History },
  { id: 'backlinks', label: 'Backlinks', icon: Link2 },
  { id: 'adsense',   label: 'AdSense',   icon: ShieldCheck },
  { id: 'costs',     label: 'Costs',     icon: DollarSign },
];

export default function TopBar({ activeTab, setActiveTab, costToday = 0, connection }) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-2xl bg-dark-bg/60 border-b border-dark-border/50">
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <motion.div
              initial={{ rotate: -15, scale: 0.9 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-neon-purple flex items-center justify-center shadow-lg shadow-brand-500/40"
            >
              <Zap className="w-5 h-5 text-white" fill="white" />
              <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
            </motion.div>
            <div>
              <h1 className="text-sm font-bold text-white tracking-tight">Growth Command</h1>
              <p className="text-[10px] text-dark-muted uppercase tracking-widest">AI Agency</p>
            </div>
          </div>

          {/* Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-dark-card/50 border border-dark-border/60 rounded-xl p-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300
                    flex items-center gap-2
                    ${isActive ? 'text-white' : 'text-dark-muted hover:text-gray-200'}
                  `}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 bg-gradient-to-r from-brand-600/70 to-brand-500/50 rounded-lg shadow-lg shadow-brand-500/20"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="hidden lg:inline relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right cluster: Connection + Cost */}
          <div className="flex items-center gap-2">
            {connection && <ConnectionStatus status={connection} />}
            <div className="glass px-3 py-1.5 rounded-full flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
              <span className="text-[10px] uppercase tracking-wider text-dark-muted">Today</span>
              <span className="text-xs font-mono font-semibold text-white">${costToday.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Mobile nav */}
        <nav className="md:hidden flex items-center gap-1 pb-2 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                  flex items-center gap-1.5
                  ${isActive ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' : 'text-dark-muted'}
                `}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
