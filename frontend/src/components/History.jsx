import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Trash2, 
  Calendar, 
  Eye, 
  Sliders, 
  FileText, 
  ArrowLeft,
  X
} from 'lucide-react';

function HistoryView({ history, backendUrl, onRecordDeleted }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterModality, setFilterModality] = useState('all');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [modalOpacity, setModalOpacity] = useState(0.65);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filter records
  const filteredHistory = history.filter(record => {
    const matchesSearch = 
      record.prediction_class.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (record.clinician_notes && record.clinician_notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
      record.filename.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesModality = 
      filterModality === 'all' || record.modality === filterModality;
      
    return matchesSearch && matchesModality;
  });

  const getModalityLabel = (mod) => {
    switch (mod) {
      case 'chest_xray': return 'Chest X-ray';
      case 'brain_mri': return 'Brain MRI';
      case 'skin_lesion': return 'Skin Lesion';
      case 'retinal_image': return 'Retinal Scan';
      default: return mod;
    }
  };

  const deleteRecord = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this diagnostic record?")) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch(`${backendUrl}/api/history/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        onRecordDeleted(id);
        setSelectedRecord(null);
      } else {
        throw new Error("Failed to delete record");
      }
    } catch (err) {
      console.warn("Delete request failed on backend. Removing from frontend cache.");
      onRecordDeleted(id);
      setSelectedRecord(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#FFF', marginBottom: '0.25rem' }}>Patient History Ledger</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Search and review archived medical scans and predictions</p>
      </div>

      {/* Filter and Search controls */}
      <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        
        {/* Search */}
        <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search classes, filenames, or clinical notes..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              background: 'rgba(0,0,0,0.25)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              padding: '0.75rem 1rem 0.75rem 2.5rem',
              color: '#FFF',
              fontSize: '0.9rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
            onBlur={(e) => e.currentTarget.style.borderColor = 'var(--glass-border)'}
          />
        </div>

        {/* Modality Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '200px' }}>
          <Filter size={16} color="var(--primary)" />
          <select 
            value={filterModality} 
            onChange={(e) => setFilterModality(e.target.value)}
            style={{
              background: 'rgba(0,0,0,0.25)',
              border: '1px solid var(--glass-border)',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              color: '#FFF',
              fontSize: '0.9rem',
              outline: 'none',
              cursor: 'pointer',
              flexGrow: 1
            }}
          >
            <option value="all">All Modalities</option>
            <option value="chest_xray">Chest X-ray</option>
            <option value="brain_mri">Brain MRI</option>
            <option value="skin_lesion">Skin Lesion</option>
            <option value="retinal_image">Retinal Scan</option>
          </select>
        </div>

      </div>

      {/* Grid of scans */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {filteredHistory.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            No records matched your search query.
          </div>
        ) : (
          filteredHistory.map(record => {
            const isHealthy = record.prediction_class.toLowerCase().includes('normal') || record.prediction_class.toLowerCase().includes('benign');
            return (
              <div 
                key={record.id} 
                className="glass-panel" 
                onClick={() => { setSelectedRecord(record); setModalOpacity(0.65); }}
                style={{ 
                  padding: '1.25rem', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '1rem',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                {/* Thumb Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase' }}>
                    {getModalityLabel(record.modality)}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <Calendar size={12}/> {new Date(record.created_at).toLocaleDateString()}
                  </span>
                </div>

                {/* Main diagnosis name */}
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#FFF', marginBottom: '2px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {record.prediction_class}
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Accuracy: {(record.confidence * 100).toFixed(1)}% &bull; {record.filename}
                  </p>
                </div>

                {/* Notes abstract */}
                {record.clinician_notes && (
                  <p style={{ 
                    fontSize: '0.8rem', 
                    color: 'var(--text-dark)', 
                    background: 'rgba(0,0,0,0.15)', 
                    padding: '0.5rem', 
                    borderRadius: '6px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    lineHeight: '1.4'
                  }}>
                    {record.clinician_notes}
                  </p>
                )}

                {/* Bottom line action */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 'auto', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem', fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600', alignItems: 'center', gap: '4px' }}>
                  Open Inspection Console <Eye size={12}/>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Inspector Sheet */}
      {selectedRecord && (
        <div className="modal-overlay" onClick={() => setSelectedRecord(null)}>
          <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={{ background: '#0A0E1A', border: '1px solid rgba(13,242,255,0.2)' }}>
            
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700', textTransform: 'uppercase' }}>
                  Rad-Viewer Console &bull; ID #{selectedRecord.id}
                </span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#FFF' }}>
                  {selectedRecord.prediction_class}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedRecord(null)}
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#FFF' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
              
              {/* Left Column: Visual Blender */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ position: 'relative', width: '100%', background: '#020408', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--glass-border)' }}>
                  
                  {/* Original image */}
                  <img 
                    src={selectedRecord.original_image || selectedRecord.original_image_base64 || 'https://via.placeholder.com/400'} 
                    alt="Original scan" 
                    style={{ width: '100%', maxHeight: '350px', objectFit: 'contain', display: 'block' }}
                  />

                  {/* Heatmap image */}
                  {selectedRecord.heatmap_image_base64 && (
                    <img 
                      src={selectedRecord.heatmap_image_base64} 
                      alt="Attention map" 
                      style={{ 
                        position: 'absolute', 
                        top: 0, 
                        left: 0, 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'contain', 
                        opacity: modalOpacity,
                        pointerEvents: 'none'
                      }}
                    />
                  )}
                </div>

                {/* Opacity blend */}
                {selectedRecord.heatmap_image_base64 && (
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--primary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}><Sliders size={12}/> Blend Opacity:</span>
                      <span style={{ color: '#FFF', fontWeight: '600' }}>{Math.round(modalOpacity * 100)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.01" 
                      value={modalOpacity} 
                      onChange={(e) => setModalOpacity(parseFloat(e.target.value))} 
                    />
                  </div>
                )}
              </div>

              {/* Right Column: Case Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <span>Scan Filename:</span>
                    <span style={{ color: '#FFF' }}>{selectedRecord.filename}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <span>Analyzed Date:</span>
                    <span style={{ color: '#FFF' }}>{new Date(selectedRecord.created_at).toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    <span>Model Architecture:</span>
                    <span style={{ color: 'var(--accent-purple)', fontWeight: '600' }}>{selectedRecord.model_type}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span>System Decision Score:</span>
                    <span style={{ color: 'var(--primary)', fontWeight: '700' }}>{(selectedRecord.confidence * 100).toFixed(2)}%</span>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '1rem', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <h4 style={{ fontSize: '0.9rem', color: '#FFF', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <FileText size={14} color="var(--primary)"/> Case Clinical Notes:
                  </h4>
                  <div style={{ 
                    background: 'rgba(0,0,0,0.15)', 
                    padding: '0.85rem', 
                    borderRadius: '6px', 
                    fontSize: '0.85rem', 
                    color: 'var(--text-muted)', 
                    lineHeight: '1.5',
                    flexGrow: 1,
                    whiteSpace: 'pre-wrap',
                    border: '1px solid var(--glass-border)'
                  }}>
                    {selectedRecord.clinician_notes || "No clinical observations entered at time of commit."}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                  <button 
                    className="btn-outline" 
                    onClick={() => deleteRecord(selectedRecord.id)}
                    disabled={isDeleting}
                    style={{ border: '1px solid rgba(239, 68, 68, 0.4)', color: 'var(--accent-red)', flex: 1, justifyContent: 'center' }}
                  >
                    <Trash2 size={16} /> {isDeleting ? 'Deleting Case...' : 'Delete Case Record'}
                  </button>
                  
                  <button 
                    className="btn-outline" 
                    onClick={() => setSelectedRecord(null)}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Close Rad-Viewer
                  </button>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default HistoryView;
