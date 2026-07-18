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
  Cpu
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
  const [selectedModel, setSelectedModel] = useState('EfficientNet-B0');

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
      console.warn("Could not connect to FastAPI backend, using offline demo mode.");
      setBackendStatus('offline');
      // Load sample local data if empty
      if (history.length === 0) {
        setHistory(getSampleHistory());
      }
    }
  };

  useEffect(() => {
    fetchHistory();
    // Poll backend status periodically
    const interval = setInterval(fetchHistory, 10000);
    return () => clearInterval(interval);
  }, [backendUrl]);

  // Fallback sample data to populate UI instantly
  const getSampleHistory = () => [
    {
      id: 101,
      modality: 'chest_xray',
      filename: 'IM-0021-xray.png',
      prediction_class: 'Pneumonia',
      confidence: 0.942,
      model_type: 'EfficientNet-B0',
      clinician_notes: 'Bilateral opacity observed in the lower lobes. Recommended follow-up PCR test.',
      created_at: '2026-07-14T09:12:00Z',
      has_heatmap: true
    },
    {
      id: 102,
      modality: 'brain_mri',
      filename: 'mri-tumor-pituitary.jpg',
      prediction_class: 'Pituitary Tumor',
      confidence: 0.887,
      model_type: 'U-Net + ViT',
      clinician_notes: 'Sellar mass showing high-contrast enhancement. Suggesting Neurosurgery consultation.',
      created_at: '2026-07-13T14:32:00Z',
      has_heatmap: true
    },
    {
      id: 103,
      modality: 'skin_lesion',
      filename: 'lesion-nevus-04.jpg',
      prediction_class: 'Melanocytic Nevus (Benign)',
      confidence: 0.975,
      model_type: 'CNN (ResNet-18)',
      clinician_notes: 'Regular margins, symmetric shape. Low risk. Yearly screening advised.',
      created_at: '2026-07-12T11:05:00Z',
      has_heatmap: true
    },
    {
      id: 104,
      modality: 'retinal_image',
      filename: 'retina-dr-severe.png',
      prediction_class: 'Severe Diabetic Retinopathy',
      confidence: 0.913,
      model_type: 'Vision Transformer (ViT)',
      clinician_notes: 'Neovascularization and multiple exudates detected. Urgent ophthalmology referral required.',
      created_at: '2026-07-11T16:45:00Z',
      has_heatmap: true
    }
  ];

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
              XAI Diagnosis Console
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
            <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><Cpu size={12}/> Engine:</span>
            <span style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>PyTorch 2.2</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}><Database size={12}/> DB Fallback:</span>
            <span style={{ color: 'var(--text-muted)' }}>SQLite</span>
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard 
            history={history} 
            onNavigate={setActiveTab} 
            backendStatus={backendStatus}
          />
        )}
        {activeTab === 'diagnose' && (
          <Diagnose 
            backendUrl={backendUrl} 
            selectedModel={selectedModel}
            onRecordAdded={handleRecordAdded}
            onNavigate={setActiveTab}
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
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
          />
        )}
      </main>
    </div>
  );
}

export default App;
