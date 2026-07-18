import React from 'react';
import { 
  Heart, 
  Brain, 
  Sparkles, 
  Eye, 
  Plus, 
  ArrowRight, 
  TrendingUp, 
  FileText, 
  CheckCircle 
} from 'lucide-react';

function Dashboard({ history, onNavigate }) {
  // Compute analytics from history
  const totalScans = history.length;
  const avgConfidence = totalScans > 0 
    ? (history.reduce((acc, curr) => acc + curr.confidence, 0) / totalScans * 100).toFixed(1)
    : 0;

  // Let's assume healthy classes are marked by 'Normal' or 'Benign' in class string
  const healthyCount = history.filter(item => 
    item.prediction_class.toLowerCase().includes('normal') || 
    item.prediction_class.toLowerCase().includes('benign')
  ).length;

  const pathologicalCount = totalScans - healthyCount;

  const recentScans = history.slice(0, 3);

  const getModalityLabel = (mod) => {
    switch (mod) {
      case 'chest_xray': return 'Chest X-ray';
      case 'brain_mri': return 'Brain MRI';
      case 'skin_lesion': return 'Skin Lesion';
      case 'retinal_image': return 'Retinal Image';
      default: return mod;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{
        padding: '2.5rem',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.6) 0%, rgba(138, 43, 226, 0.08) 100%)',
        borderLeft: '4px solid var(--primary)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: '800', marginBottom: '0.5rem', color: '#FFF' }}>
            MedVision Diagnostics
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: '1.5', maxWidth: '600px' }}>
            Unifying Convolutional Networks, Vision Transformers, and Explainable AI (Grad-CAM) to provide transparent, high-confidence radiological decision support.
          </p>
        </div>
        <button 
          className="btn-glow"
          onClick={() => onNavigate('diagnose')}
          style={{ fontSize: '1rem', padding: '1rem 2rem' }}
        >
          <Plus size={20} /> Run New Diagnosis
        </button>
      </div>

      {/* Stats row */}
      <div className="stats-container">
        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(13, 242, 255, 0.1)', color: 'var(--primary)' }}>
            <FileText size={24} />
          </div>
          <div>
            <div className="stat-value">{totalScans}</div>
            <div className="stat-label">Total Scans Indexed</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(138, 43, 226, 0.1)', color: 'var(--secondary)' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="stat-value">{avgConfidence}%</div>
            <div className="stat-label">Average Confidence</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-green)' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div className="stat-value">{healthyCount}</div>
            <div className="stat-label">Normal / Benign Cases</div>
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)' }}>
            <TrendingUp size={24} style={{ transform: 'rotate(90deg)' }} />
          </div>
          <div>
            <div className="stat-value">{pathologicalCount}</div>
            <div className="stat-label">Pathologies Detected</div>
          </div>
        </div>
      </div>

      {/* Modality Fast Launch Grid */}
      <div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} color="var(--primary)"/> Diagnostic Scanner Modules
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          
          <div className="glass-panel modality-card" onClick={() => onNavigate('diagnose')}>
            <div className="modality-icon" style={{ color: 'var(--primary)', background: 'rgba(13, 242, 255, 0.1)' }}>
              <Heart size={28} />
            </div>
            <div>
              <h4 style={{ fontWeight: '700', marginBottom: '0.25rem', color: '#FFF' }}>Chest X-ray</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pneumonia, Tuberculosis, Effusion detection using EfficientNet</p>
            </div>
          </div>

          <div className="glass-panel modality-card" onClick={() => onNavigate('diagnose')}>
            <div className="modality-icon" style={{ color: 'var(--accent-purple)', background: 'rgba(138, 43, 226, 0.1)' }}>
              <Brain size={28} />
            </div>
            <div>
              <h4 style={{ fontWeight: '700', marginBottom: '0.25rem', color: '#FFF' }}>Brain MRI</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Glioma, Meningioma, Pituitary segmentations using U-Net & ViT</p>
            </div>
          </div>

          <div className="glass-panel modality-card" onClick={() => onNavigate('diagnose')}>
            <div className="modality-icon" style={{ color: 'var(--accent-amber)', background: 'rgba(245, 158, 11, 0.1)' }}>
              <Sparkles size={28} />
            </div>
            <div>
              <h4 style={{ fontWeight: '700', marginBottom: '0.25rem', color: '#FFF' }}>Skin Lesion</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Melanoma, Basal Cell, Nevus classifications with deep ResNet</p>
            </div>
          </div>

          <div className="glass-panel modality-card" onClick={() => onNavigate('diagnose')}>
            <div className="modality-icon" style={{ color: 'var(--accent-red)', background: 'rgba(239, 68, 68, 0.1)' }}>
              <Eye size={28} />
            </div>
            <div>
              <h4 style={{ fontWeight: '700', marginBottom: '0.25rem', color: '#FFF' }}>Retinal Scan</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Diabetic Retinopathy grading using Vision Transformers</p>
            </div>
          </div>

        </div>
      </div>

      {/* Split layout: Recent Activity + Explainability Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '2rem', flexWrap: 'wrap' }}>
        
        {/* Recent Diagnoses */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#FFF' }}>Recent Activity</h3>
            <button 
              onClick={() => onNavigate('history')}
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', fontWeight: '600' }}
            >
              View Full History <ArrowRight size={14} />
            </button>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentScans.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No diagnoses run yet. Select a scanner module to upload an image.
              </div>
            ) : (
              recentScans.map((scan) => {
                const isHealthy = scan.prediction_class.toLowerCase().includes('normal') || scan.prediction_class.toLowerCase().includes('benign');
                return (
                  <div key={scan.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.02)',
                    borderLeft: `3px solid ${isHealthy ? 'var(--accent-green)' : 'var(--accent-red)'}`
                  }}>
                    <div>
                      <div style={{ fontWeight: '600', color: '#FFF' }}>{getModalityLabel(scan.modality)}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{scan.filename} &bull; {new Date(scan.created_at).toLocaleDateString()}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: '700', color: isHealthy ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                        {scan.prediction_class}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {(scan.confidence * 100).toFixed(1)}% Confidence
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Explainability Explainers */}
        <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#FFF' }}>Explainable AI (Grad-CAM)</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
            MedVision utilizes **Grad-CAM (Gradient-weighted Class Activation Mapping)** to solve the "black box" problem of medical neural networks.
          </p>
          <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(138, 43, 226, 0.05)', border: '1px solid rgba(138, 43, 226, 0.15)' }}>
            <h4 style={{ color: 'var(--accent-purple)', fontSize: '0.9rem', fontWeight: '700', marginBottom: '0.25rem' }}>How it works:</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              By analyzing the gradients flowing into the final convolutional layer, we project back where the AI focused its visual attention. This assists clinicians in localized visual validation of diagnoses.
            </p>
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-dark)', fontStyle: 'italic' }}>
            *Disclaimer: Predictions are generated by deep neural models for computer-aided support and must be validated by board-certified radiologists.
          </p>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
