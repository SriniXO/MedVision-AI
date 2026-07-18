import React, { useState } from 'react';
import { 
  Settings, 
  Server, 
  Database, 
  Cpu, 
  Sliders, 
  Info,
  CheckCircle 
} from 'lucide-react';

function SettingsView({ backendUrl, setBackendUrl, selectedModel, setSelectedModel }) {
  const [urlInput, setUrlInput] = useState(backendUrl);
  const [dbType, setDbType] = useState('sqlite');
  const [postgresHost, setPostgresHost] = useState('localhost');
  const [postgresUser, setPostgresUser] = useState('postgres');
  const [threshold, setThreshold] = useState(0.70);
  const [isSaved, setIsSaved] = useState(false);

  const saveConfiguration = (e) => {
    e.preventDefault();
    setBackendUrl(urlInput);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', maxWidth: '800px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#FFF', marginBottom: '0.25rem' }}>System Settings</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configure API endpoints, model behaviors, and database connection pools</p>
      </div>

      <form onSubmit={saveConfiguration} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* API Endpoint Config */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={18} color="var(--primary)"/> Backend Connection Settings
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Configure connection URLs for FastAPI REST endpoints serving deep learning models</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>FastAPI Gateway URL</label>
            <input 
              type="text" 
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              style={{
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                color: '#FFF',
                fontSize: '0.9rem',
                outline: 'none',
                fontFamily: 'monospace'
              }}
              placeholder="e.g. http://localhost:8000"
            />
          </div>
        </div>

        {/* Model Selection and Thresholds */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={18} color="var(--accent-purple)"/> Neural Network Configurations
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Primary Backbone Model</label>
              <select 
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                style={{
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  padding: '0.75rem 1rem',
                  color: '#FFF',
                  fontSize: '0.9rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="EfficientNet-B0">EfficientNet-B0 (Pretrained)</option>
                <option value="ResNet-18">CNN - ResNet-18 (High Latency Core)</option>
                <option value="Vision Transformer (ViT-B/16)">Vision Transformer (ViT-B/16)</option>
                <option value="U-Net + CNN Encoder">U-Net + CNN (Hybrid Segmenter)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>Confidence Decision Threshold</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input 
                  type="range" 
                  min="0.5" 
                  max="0.95" 
                  step="0.05" 
                  value={threshold} 
                  onChange={(e) => setThreshold(parseFloat(e.target.value))} 
                />
                <span style={{ fontWeight: '700', color: 'var(--primary)', minWidth: '35px' }}>{Math.round(threshold * 100)}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Database configurations */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={18} color="var(--accent-amber)"/> History Database Engine
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Select the persistent store. SQLite is recommended for quick developer trials; PostgreSQL is recommended for hospital database clusters.</p>

          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="dbType" 
                value="sqlite" 
                checked={dbType === 'sqlite'} 
                onChange={() => setDbType('sqlite')}
                style={{ accentColor: 'var(--primary)' }}
              />
              <span style={{ fontSize: '0.9rem', color: '#FFF' }}>SQLite (Default Local)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input 
                type="radio" 
                name="dbType" 
                value="postgresql" 
                checked={dbType === 'postgresql'}
                onChange={() => setDbType('postgresql')}
                style={{ accentColor: 'var(--primary)' }}
              />
              <span style={{ fontSize: '0.9rem', color: '#FFF' }}>PostgreSQL Cluster</span>
            </label>
          </div>

          {dbType === 'postgresql' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Database Host</label>
                <input 
                  type="text" 
                  value={postgresHost} 
                  onChange={(e) => setPostgresHost(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.2)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px',
                    padding: '0.5rem 0.75rem',
                    color: '#FFF',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Database User</label>
                <input 
                  type="text" 
                  value={postgresUser} 
                  onChange={(e) => setPostgresUser(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.2)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px',
                    padding: '0.5rem 0.75rem',
                    color: '#FFF',
                    fontSize: '0.85rem',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
          {isSaved && (
            <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              <CheckCircle size={16} /> Configurations Saved Successfully!
            </span>
          )}
          <button type="submit" className="btn-glow">
            Save System Configurations
          </button>
        </div>

      </form>
    </div>
  );
}

export default SettingsView;
