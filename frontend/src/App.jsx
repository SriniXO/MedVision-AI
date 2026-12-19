import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  History, 
  BarChart3, 
  Settings, 
  ShieldCheck,
  Server,
  Database,
  Cpu,
  AlertTriangle
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Diagnose from './components/Diagnose';
import HistoryView from './components/History';
import Analytics from './components/Analytics';
import SettingsView from './components/Settings';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [history, setHistory] = useState([]);
  const [backendUrl, setBackendUrl] = useState('http://localhost:8000');
  const [backendStatus, setBackendStatus] = useState('checking');
  const [scanType, setScanType] = useState('chest_xray');

  // Fetch history from API
  const fetchHistory = async () => {
    try {
      const res = await fetch(`${backendUrl}/api/history`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
        setBackendStatus('online');
      } else {
        setBackendStatus('offline');
      }
    } catch (err) {
      console.warn("Could not connect to FastAPI backend.", err);
      setBackendStatus('offline');
    }
  };

  useEffect(() => {
    fetchHistory();
    // Poll backend status, more often while it is unavailable so recovery shows quickly
    const interval = setInterval(fetchHistory, backendStatus === 'online' ? 10000 : 3000);
    return () => clearInterval(interval);
  }, [backendUrl, backendStatus]);

  const navigate = (tab, type) => {
    if (type) setScanType(type);
    setActiveTab(tab);
  };

  const handleRecordDeleted = (id) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleRecordAdded = (record) => {
    setHistory(prev => [record, ...prev]);
  };

  return (
    <div className="dashboard-grid">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            borderRadius: '10px', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <ShieldCheck size={20} color="#000" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: '800', letterSpacing: '0.5px', background: 'linear-gradient(to right, #FFF, #94A3B8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              MEDVISION AI
            </h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--primary)', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase' }}>
              Medical Image Analysis Demo
            </span>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexGrow: 1 }}>
          <button 
            className={`btn-outline ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
            style={{ width: '100%', justifyContent: 'flex-start', border: activeTab === 'dashboard' ? '1px solid var(--primary)' : '1px solid transparent', background: activeTab === 'dashboard' ? 'rgba(13,242,255,0.08)' : '' }}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button 
            className={`btn-outline ${activeTab === 'diagnose' ? 'active' : ''}`}
            onClick={() => setActiveTab('diagnose')}
            style={{ width: '100%', justifyContent: 'flex-start', border: activeTab === 'diagnose' ? '1px solid var(--primary)' : '1px solid transparent', background: activeTab === 'diagnose' ? 'rgba(13,242,255,0.08)' : '' }}
          >
            <Activity size={18} /> Diagnose Scanner
          </button>
          <button 
            className={`btn-outline ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
            style={{ width: '100%', justifyContent: 'flex-start', border: activeTab === 'history' ? '1px solid var(--primary)' : '1px solid transparent', background: activeTab === 'history' ? 'rgba(13,242,255,0.08)' : '' }}
          >
            <History size={18} /> Patient History
          </button>
          <button 
            className={`btn-outline ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
            style={{ width: '100%', justifyContent: 'flex-start', border: activeTab === 'analytics' ? '1px solid var(--primary)' : '1px solid transparent', background: activeTab === 'analytics' ? 'rgba(13,242,255,0.08)' : '' }}
          >
            <BarChart3 size={18} /> Model Analytics
          </button>
          <button 
            className={`btn-outline ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
            style={{ width: '100%', justifyContent: 'flex-start', border: activeTab === 'settings' ? '1px solid var(--primary)' : '1px solid transparent', background: activeTab === 'settings' ? 'rgba(13,242,255,0.08)' : '' }}
          >
            <Settings size={18} /> System Settings
          </button>
        </nav>

        {/* Footer Info */}
        <div className="glass-panel" style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><Server size={12}/> API Status:</span>
            <span style={{ 
              color: backendStatus === 'online' ? 'var(--accent-green)' : (backendStatus === 'checking' ? 'var(--accent-amber)' : 'var(--accent-red)'),
              fontWeight: '600'
            }}>
              {backendStatus.toUpperCase()}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><Cpu size={12}/> Model:</span>
            <span style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>Untrained</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><Database size={12}/> DB Fallback:</span>
            <span style={{ color: 'var(--text-muted)' }}>SQLite</span>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        <div className="notice notice-warning" role="note">
          <AlertTriangle size={18} />
          <span><strong>Untrained demo, not for medical use.</strong> Predictions and heatmaps come from a random network and have no medical meaning.</span>
        </div>
        {backendStatus === 'offline' && (
          <div className="notice notice-error" role="alert">
            <Server size={18} />
            <span><strong>Backend offline.</strong> Analysis is unavailable, and saved history may be missing or out of date.</span>
          </div>
        )}
        {activeTab === 'dashboard' && (
          <Dashboard 
            history={history} 
            onNavigate={navigate} 
          />
        )}
        {activeTab === 'diagnose' && (
          <Diagnose 
            backendUrl={backendUrl} 
            scanType={scanType}
            setScanType={setScanType}
            onRecordAdded={handleRecordAdded}
            onBackendCheck={fetchHistory}
          />
        )}
        {activeTab === 'history' && (
          <HistoryView 
            history={history} 
            backendUrl={backendUrl}
            onRecordDeleted={handleRecordDeleted}
          />
        )}
        {activeTab === 'analytics' && (
          <Analytics history={history} />
        )}
        {activeTab === 'settings' && (
          <SettingsView 
            backendUrl={backendUrl} 
            setBackendUrl={setBackendUrl}
          />
        )}
      </main>
    </div>
  );
}

export default App;
