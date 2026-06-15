import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resumeApi, aiApi } from '../services/api';
import { formatDate, formatDateTime, scoreBadgeClass } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';

export default function History() {
  const navigate = useNavigate();
  const [resumes, setResumes]       = useState([]);
  const [optimized, setOptimized]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [activeTab, setActiveTab]   = useState('uploaded');
  const [deleting, setDeleting]     = useState(null);

  useEffect(() => {
    Promise.all([resumeApi.list(), aiApi.listBuilder()])
      .then(([r, o]) => {
        setResumes(r.data);
        setOptimized(o.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteResume = async (id) => {
    setDeleting(id);
    try {
      await resumeApi.delete(id);
      setResumes(prev => prev.filter(r => r.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const handleDeleteOptimized = async (id) => {
    setDeleting(`opt-${id}`);
    try {
      await aiApi.deleteBuilder(id);
      setOptimized(prev => prev.filter(r => r.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="page-content animate-fade-in">
      <div style={{ marginBottom: '28px' }}>
        <h1 className="page-title">Resume History</h1>
        <p className="page-subtitle">All your uploaded and saved resumes in one place</p>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ maxWidth: '360px', marginBottom: '24px' }}>
        <button
          id="history-tab-uploaded"
          className={`tab${activeTab === 'uploaded' ? ' active' : ''}`}
          onClick={() => setActiveTab('uploaded')}
        >
          📄 Uploaded ({resumes.length})
        </button>
        <button
          id="history-tab-saved"
          className={`tab${activeTab === 'saved' ? ' active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          💾 Saved ({optimized.length})
        </button>
      </div>

      {loading ? (
        <Card>
          <div className="loading-state">
            <span className="spinner spinner-dark" style={{ width: 36, height: 36, borderWidth: 3 }} />
            <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Loading history…</span>
          </div>
        </Card>
      ) : activeTab === 'uploaded' ? (
        resumes.length === 0 ? (
          <Card>
            <div className="empty-state">
              <span className="empty-state-icon">📭</span>
              <p className="empty-state-title">No resumes uploaded yet</p>
              <p className="empty-state-desc">Upload your first resume to get started</p>
              <Button id="history-upload-btn" onClick={() => navigate('/analyzer')}>Upload Resume</Button>
            </div>
          </Card>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Uploaded</th>
                  <th>ATS Score</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {resumes.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '18px' }}>📄</span>
                        <span style={{ fontWeight: 600 }}>{r.filename}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{formatDate(r.uploaded_at)}</td>
                    <td>
                      {r.has_analysis ? (
                        <span className="badge badge-success">Analyzed</span>
                      ) : (
                        <span className="badge" style={{ background: 'var(--color-surface-3)', color: 'var(--color-text-dim)' }}>
                          —
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${r.has_analysis ? 'badge-success' : 'badge-warning'}`}>
                        {r.has_analysis ? 'Complete' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Button
                          id={`analyze-btn-${r.id}`}
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate('/analyzer')}
                        >
                          Analyze
                        </Button>
                        <Button
                          id={`delete-resume-btn-${r.id}`}
                          variant="danger"
                          size="sm"
                          loading={deleting === r.id}
                          onClick={() => handleDeleteResume(r.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        /* Saved / Builder tab */
        optimized.length === 0 ? (
          <Card>
            <div className="empty-state">
              <span className="empty-state-icon">📭</span>
              <p className="empty-state-title">No saved resumes yet</p>
              <p className="empty-state-desc">Build and save a resume from the Resume Builder</p>
              <Button id="history-builder-btn" onClick={() => navigate('/builder')}>Go to Builder</Button>
            </div>
          </Card>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Version Name</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {optimized.map(r => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '18px' }}>💾</span>
                        <span style={{ fontWeight: 600 }}>{r.version_name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)' }}>{formatDateTime(r.created_at)}</td>
                    <td>
                      <Button
                        id={`delete-opt-btn-${r.id}`}
                        variant="danger"
                        size="sm"
                        loading={deleting === `opt-${r.id}`}
                        onClick={() => handleDeleteOptimized(r.id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
