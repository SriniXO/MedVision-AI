import React, { useState } from 'react';
import { 
  Settings, 
  Server, 
  Cpu, 
  Sliders, 
  Info,
  CheckCircle 
} from 'lucide-react';

function SettingsView({ backendUrl, setBackendUrl }) {
  const [urlInput, setUrlInput] = useState(backendUrl);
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
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Configure the backend connection</p>
      </div>

      <form onSubmit={saveConfiguration} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* API Endpoint Config */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Server size={18} color="var(--primary)"/> Backend Connection Settings
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Configure connection URLs for FastAPI REST endpoints </p>
          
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

        {/* Model status */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={18} color="var(--accent-purple)"/> Model
          </h3>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>All X-ray types use one untrained demo CNN. Model options will appear here once trained models exist.</p>
        </div>

        {/* Action Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
          {isSaved && (
            <span style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
              <CheckCircle size={16} /> Backend URL applied until you reload the page
            </span>
          )}
          <button type="submit" className="btn-glow">
            Apply Backend URL
          </button>
        </div>

      </form>
    </div>
  );
}

export default SettingsView;
