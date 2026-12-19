import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Sparkles, 
  Sliders, 
  FileText, 
  AlertCircle, 
  ArrowRight
} from 'lucide-react';

import { XRAY_TYPES } from '../xrayTypes';

function Diagnose({ backendUrl, xrayType, setXrayType, onRecordAdded, onBackendCheck }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [diagnosing, setDiagnosing] = useState(false);
  const [result, setResult] = useState(null);
  const [diagnosisError, setDiagnosisError] = useState(null);
  const [opacity, setOpacity] = useState(0.65);
  const [clinicianNotes, setClinicianNotes] = useState('');
  const [saveStatus, setSaveStatus] = useState('idle'); // idle, saving, saved, error
  const fileInputRef = useRef(null);

  const handleModalityChange = (type) => {
    setXrayType(type);
    resetState();
  };

  const resetState = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setDiagnosisError(null);
    setClinicianNotes('');
    setSaveStatus('idle');
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setDiagnosisError(null);
      setSaveStatus('idle');
    }
  };

  const triggerUpload = () => {
    fileInputRef.current.click();
  };

  const runDiagnosis = async () => {
    if (!selectedFile) return;

    setDiagnosing(true);
    setResult(null);
    setDiagnosisError(null);
    setSaveStatus('idle');

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('modality', xrayType);

    try {
      const response = await fetch(`${backendUrl}/api/predict`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setResult(data);
      } else {
        // 4xx responses explain what is wrong with the upload
        const body = response.status < 500 ? await response.json().catch(() => null) : null;
        if (typeof body?.detail === 'string') {
          setDiagnosisError(`${body.detail} There is no result.`);
          return;
        }
        throw new Error(`Analysis request failed (${response.status})`);
      }
    } catch (err) {
      console.error("Analysis failed:", err);
      setDiagnosisError("Analysis failed, so there is no result. Check that the backend is running, then try again.");
    } finally {
      setDiagnosing(false);
      onBackendCheck(); // keep the offline notice in step with what just happened
    }
  };

  const saveToLogs = async () => {
    if (!result) return;
    setSaveStatus('saving');

    const recordData = {
      modality: result.modality,
      filename: result.filename,
      prediction_class: result.prediction_class,
      confidence: result.confidence,
      model_type: result.model_type,
      clinician_notes: clinicianNotes,
      original_image: result.original_image_base64 || previewUrl, // fallbacks
      heatmap_image: result.heatmap_image_base64
    };

    try {
      const response = await fetch(`${backendUrl}/api/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recordData),
      });

      if (response.ok) {
        const savedRecord = await response.json();
        onRecordAdded(savedRecord);
        setSaveStatus('saved');
      } else {
        throw new Error("Failed to save diagnosis");
      }
    } catch (err) {
      console.error("Save failed:", err);
      setSaveStatus('error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Selection Tabs */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.25rem', color: '#FFF' }}>X-ray Console</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>Select the type of X-ray, then upload an image</p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          {XRAY_TYPES.map(({ id, label, icon: Icon }) => (
            <button 
              key={id}
              className={`modality-card ${xrayType === id ? 'active' : ''}`}
              onClick={() => handleModalityChange(id)}
              disabled={diagnosing}
              style={{ width: '100%', color: 'var(--text-primary)' }}
            >
              <Icon size={24} />
              <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: result ? '1.1fr 0.9fr' : '1fr', gap: '2rem' }}>
        
        {/* Upload and Visualization Console */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', minHeight: '400px', justifyContent: 'center' }}>
          
          {!previewUrl ? (
            // Drag Drop Zone
            <div 
              onClick={triggerUpload}
              style={{
                border: '2px dashed var(--glass-border)',
                borderRadius: '12px',
                padding: '4rem 2rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1rem'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
            >
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(13, 242, 255, 0.08)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                <Upload size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', color: '#FFF', marginBottom: '0.25rem' }}>Upload X-ray image</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Click to browse (PNG or JPG, up to 10 MB)</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/png,image/jpeg"
                style={{ display: 'none' }} 
              />
            </div>
          ) : (
            // Image Preview Console
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div className="scanner-container" style={{ position: 'relative', width: '100%', maxHeight: '420px', display: 'flex', justifyContent: 'center', background: '#020408', borderRadius: '12px', overflow: 'hidden' }}>
                
                {/* Underlay original image */}
                <img 
                  src={previewUrl} 
                  alt="Original Diagnostic Scan" 
                  style={{ width: '100%', maxHeight: '420px', objectFit: 'contain', display: 'block' }}
                />

                {/* Overlaid Heatmap */}
                {result && result.heatmap_image_base64 && (
                  <img 
                    src={result.heatmap_image_base64} 
                    alt="Grad-CAM Hotspot Analysis" 
                    style={{ 
                      position: 'absolute', 
                      top: 0, 
                      left: 0, 
                      width: '100%', 
                      height: '100%', 
                      objectFit: 'contain',
                      opacity: opacity,
                      pointerEvents: 'none',
                      transition: 'opacity 0.05s linear'
                    }}
                  />
                )}

                {/* Radar beam lines */}
                {diagnosing && <div className="scan-beam" />}
              </div>

              {/* Console Sliders & Info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Active Scan:</span>
                  <span style={{ fontSize: '0.85rem', color: '#FFF', fontWeight: '600' }}>{selectedFile?.name}</span>
                </div>
                
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button className="btn-outline" onClick={resetState} disabled={diagnosing} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                    Remove Scan
                  </button>
                  {!result && (
                    <button 
                      className="btn-glow" 
                      onClick={runDiagnosis} 
                      disabled={diagnosing}
                      style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}
                    >
                      {diagnosing ? 'Running XAI Engine...' : 'Run Diagnostics'} <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>

              {diagnosisError && (
                <div className="notice notice-error" role="alert" style={{ marginBottom: 0 }}>
                  <AlertCircle size={18} />
                  <span>{diagnosisError}</span>
                </div>
              )}

              {/* Interactive Blending Controls */}
              {result && (
                <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Sliders size={14}/> GRAD-CAM Heatmap Blend Opacity
                    </label>
                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#FFF' }}>{Math.round(opacity * 100)}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.01" 
                    value={opacity} 
                    onChange={(e) => setOpacity(parseFloat(e.target.value))} 
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dark)', marginTop: '4px' }}>
                    <span>0% (Raw Scan Only)</span>
                    <span>100% (Full Attention Overlay)</span>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Results Sidebar Panel */}
        {result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Primary Diagnosis Alert */}
            <div className="glass-panel" style={{ 
              padding: '1.5rem', 
              borderLeft: `4px solid ${
                result.prediction_class.toLowerCase().includes('normal') || result.prediction_class.toLowerCase().includes('benign') 
                  ? 'var(--accent-green)' 
                  : 'var(--accent-red)'
              }` 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Demo Output (Untrained)</span>
                <span className={`badge ${
                  result.prediction_class.toLowerCase().includes('normal') || result.prediction_class.toLowerCase().includes('benign') 
                    ? 'badge-healthy' 
                    : 'badge-danger'
                }`}>
                  {(result.confidence * 100).toFixed(1)}% Confidence
                </span>
              </div>
              
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#FFF', marginBottom: '0.5rem' }}>
                {result.prediction_class}
              </h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>Model:</span>
                <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{result.model_type}</span>
              </div>
            </div>

            {/* Class Probability Distribution */}
            {result.class_probabilities && (
              <div className="glass-panel" style={{ padding: '1.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem', color: '#FFF' }}>Prediction Distribution</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {result.class_probabilities.map((item, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                        <span style={{ color: idx === 0 ? '#FFF' : 'var(--text-muted)', fontWeight: idx === 0 ? '600' : '400' }}>
                          {item.class_name}
                        </span>
                        <span style={{ color: idx === 0 ? 'var(--primary)' : 'var(--text-muted)', fontWeight: '600' }}>
                          {(item.score * 100).toFixed(1)}%
                        </span>
                      </div>
                      
                      {/* Bar indicator */}
                      <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ 
                          width: `${item.score * 100}%`, 
                          height: '100%', 
                          background: idx === 0 ? 'linear-gradient(to right, var(--primary), var(--secondary))' : 'var(--glass-border)',
                          borderRadius: '3px'
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Explainable AI breakdown */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '0.5rem', color: '#FFF', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} color="var(--primary)"/> Grad-CAM Localization Notes
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                {result.model_explanation}
              </p>
            </div>

            {/* Clinician Notes Uploader */}
            <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{ fontSize: '0.95rem', fontWeight: '700', color: '#FFF', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={16} color="var(--secondary)"/> Clinician Notes & Diagnostics
              </label>
              
              <textarea 
                rows="3"
                placeholder="Enter patient observations, findings, and radiological signs here..."
                value={clinicianNotes}
                onChange={(e) => setClinicianNotes(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  color: '#FFF',
                  fontSize: '0.85rem',
                  resize: 'none',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
              />

              {saveStatus === 'error' && (
                <div className="notice notice-error" role="alert" style={{ marginBottom: 0 }}>
                  <AlertCircle size={18} />
                  <span>Save failed. This record was not stored. Check the backend and try again.</span>
                </div>
              )}

              <button 
                className="btn-glow" 
                onClick={saveToLogs} 
                disabled={saveStatus === 'saving' || saveStatus === 'saved'}
                style={{ 
                  width: '100%', 
                  justifyContent: 'center',
                  background: saveStatus === 'saved' ? 'var(--accent-green)' : '',
                  color: saveStatus === 'saved' ? '#FFF' : '#000'
                }}
              >
                {saveStatus === 'saving' && 'Saving Record...'}
                {saveStatus === 'saved' && 'Saved to History Ledger'}
                {saveStatus === 'error' && 'Retry Save'}
                {saveStatus === 'idle' && 'Commit to Diagnostics Ledger'}
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default Diagnose;
