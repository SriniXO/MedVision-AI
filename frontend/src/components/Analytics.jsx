import React from 'react';
import { 
  BarChart3, 
  Activity, 
  ShieldCheck, 
  Info 
} from 'lucide-react';

import { XRAY_TYPES, getXrayLabel } from '../xrayTypes';

function Analytics({ history }) {
  // Aggregate data
  const total = history.length;
  
  const modalityCounts = history.reduce((acc, curr) => {
    acc[curr.modality] = (acc[curr.modality] || 0) + 1;
    return acc;
  }, Object.fromEntries(XRAY_TYPES.map(({ id }) => [id, 0])));

  const healthyCount = history.filter(item => 
    item.prediction_class.toLowerCase().includes('normal') || 
    item.prediction_class.toLowerCase().includes('benign')
  ).length;

  const pathologicalCount = total - healthyCount;

  // Find max count for scaling vertical bar charts
  const countsArray = Object.values(modalityCounts);
  const maxCount = Math.max(...countsArray, 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#FFF', marginBottom: '0.25rem' }}>Saved Record Analytics</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Counts of saved demo outputs. These are not measures of model accuracy.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
        
        {/* Modality Volume Distribution (Vertical Bar Chart) */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={18} color="var(--primary)"/> Saved Records by X-ray Type
          </h3>
          
          <div style={{ height: '220px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: '20px', borderBottom: '1px solid var(--glass-border)' }}>
            {Object.keys(modalityCounts).map((modKey) => {
              const count = modalityCounts[modKey];
              // Percentage height relative to maxCount
              const barHeight = total > 0 ? (count / maxCount) * 150 : 10;
              return (
                <div key={modKey} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', width: '60px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)' }}>{count}</span>
                  <div style={{
                    width: '32px',
                    height: `${barHeight}px`,
                    background: 'linear-gradient(to top, var(--secondary), var(--primary))',
                    borderRadius: '6px 6px 0 0',
                    transition: 'height 0.5s ease',
                    boxShadow: '0 0 10px rgba(13, 242, 255, 0.2)'
                  }} />
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center', whiteSpace: 'nowrap', textOverflow: 'ellipsis', width: '100%', overflow: 'hidden' }}>
                    {getXrayLabel(modKey)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pathology Split (SVG Donut Chart) */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} color="var(--accent-purple)"/> Abnormal vs. Normal Outputs
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', height: '200px' }}>
            {total === 0 ? (
              <span style={{ color: 'var(--text-muted)' }}>No statistics available</span>
            ) : (
              <>
                {/* SVG circular donut chart */}
                <svg width="150" height="150" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                  {/* Background Circle */}
                  <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="var(--glass-border)" strokeWidth="3" />
                  
                  {/* Normal segment (Healthy: Green) */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="transparent" 
                    stroke="var(--accent-green)" 
                    strokeWidth="3.2" 
                    strokeDasharray={`${(healthyCount / total) * 100} ${100 - (healthyCount / total) * 100}`}
                    strokeDashoffset="0"
                    style={{ transition: 'stroke-dasharray 0.5s ease' }}
                  />

                  {/* Pathological segment (Red) */}
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="transparent" 
                    stroke="var(--accent-red)" 
                    strokeWidth="3.2" 
                    strokeDasharray={`${(pathologicalCount / total) * 100} ${100 - (pathologicalCount / total) * 100}`}
                    strokeDashoffset={`${100 - (healthyCount / total) * 100}`}
                    style={{ transition: 'stroke-dasharray 0.5s ease' }}
                  />
                </svg>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--accent-green)' }} />
                    <div>
                      <span style={{ color: '#FFF', fontWeight: '600' }}>Normal ({((healthyCount/total)*100).toFixed(0)}%)</span>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{healthyCount} Scans</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--accent-red)' }} />
                    <div>
                      <span style={{ color: '#FFF', fontWeight: '600' }}>Abnormal ({((pathologicalCount/total)*100).toFixed(0)}%)</span>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pathologicalCount} Scans</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

      </div>

      {/* Model Diagnostic Capabilities Table */}
      <div className="glass-panel" style={{ padding: '1.75rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1rem', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="var(--primary)"/> Model Status by X-ray Type
        </h3>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '1rem' }}>X-ray Type</th>
                <th style={{ padding: '1rem' }}>Planned Findings</th>
                <th style={{ padding: '1rem' }}>Status</th>
                <th style={{ padding: '1rem' }}>Measured Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {XRAY_TYPES.map(({ id, label, findings }) => (
                <tr key={id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                  <td style={{ padding: '1rem', fontWeight: '600', color: '#FFF' }}>{label}</td>
                  <td style={{ padding: '1rem' }}>{findings}</td>
                  <td style={{ padding: '1rem', color: 'var(--accent-amber)' }}>Untrained</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>Not measured</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pipeline note banner */}
      <div className="glass-panel" style={{ padding: '1.25rem', background: 'rgba(13,242,255,0.02)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <Info size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }}/>
        <div>
          <h4 style={{ color: '#FFF', fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.25rem' }}>About the current model</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: '1.4' }}>
            Every X-ray type currently uses the same small CNN with random weights. Accuracy will be listed here once trained models have been tested.
          </p>
        </div>
      </div>

    </div>
  );
}

export default Analytics;
