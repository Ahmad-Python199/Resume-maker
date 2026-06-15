import { useState, useEffect } from 'react';
import { resumeApi, aiApi } from '../services/api';
import { getErrorMessage } from '../utils/helpers';
import FileUpload from '../components/FileUpload';
import ScoreRing from '../components/ScoreRing';
import Card from '../components/Card';
import Button from '../components/Button';

const ChipList = ({ items, variant = '' }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
    {items.length === 0
      ? <span style={{ color: 'var(--color-text-dim)', fontSize: '13px' }}>None detected</span>
      : items.map((item, i) => (
          <span key={i} className={`chip${variant ? ' chip-' + variant : ''}`}>{item}</span>
        ))
    }
  </div>
);

const BulletList = ({ items, icon = '•' }) => (
  <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    {items.map((item, i) => (
      <li key={i} style={{ display: 'flex', gap: '10px', fontSize: '14px', color: 'var(--color-text)' }}>
        <span style={{ flexShrink: 0 }}>{icon}</span>
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

export default function Analyzer() {
  const [resumes, setResumes]   = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [uploading, setUploading]   = useState(false);
  const [analyzing, setAnalyzing]   = useState(false);
  const [analysis, setAnalysis]     = useState(null);
  const [error, setError]           = useState('');

  // Load existing resumes
  useEffect(() => {
    resumeApi.list().then(res => setResumes(res.data)).catch(() => {});
  }, []);

  const handleUpload = async (file) => {
    setUploading(true);
    setError('');
    try {
      const res = await resumeApi.upload(file);
      const newResume = res.data;
      setResumes(prev => [newResume, ...prev]);
      setSelectedId(String(newResume.id));
      setAnalysis(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedId) { setError('Please upload or select a resume first.'); return; }
    setAnalyzing(true);
    setError('');
    setAnalysis(null);
    try {
      const res = await aiApi.analyze(Number(selectedId));
      setAnalysis(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="page-content animate-fade-in">
      <div style={{ marginBottom: '28px' }}>
        <h1 className="page-title">Resume Analyzer</h1>
        <p className="page-subtitle">Upload your resume and get an AI-powered ATS score with detailed feedback</p>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '20px' }}>⚠️ {error}</div>
      )}

      {/* Upload + Select */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        <Card>
          <h3 style={{ marginBottom: '16px', fontSize: '15px', fontWeight: 700 }}>📤 Upload New Resume</h3>
          <FileUpload onFile={handleUpload} loading={uploading} />
        </Card>

        <Card>
          <h3 style={{ marginBottom: '16px', fontSize: '15px', fontWeight: 700 }}>📋 Or Select Existing</h3>
          {resumes.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 16px' }}>
              <span style={{ fontSize: '32px', opacity: 0.4 }}>📭</span>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>No resumes uploaded yet</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {resumes.map(r => (
                <div
                  key={r.id}
                  onClick={() => { setSelectedId(String(r.id)); setAnalysis(null); }}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: selectedId === String(r.id) ? 'var(--color-primary-glow)' : 'var(--color-surface-2)',
                    border: `1px solid ${selectedId === String(r.id) ? 'rgba(99,102,241,0.4)' : 'var(--color-border)'}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span>📄</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>{r.filename}</div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-dim)' }}>
                        {r.has_analysis ? '✅ Analyzed' : 'Not analyzed'}
                      </div>
                    </div>
                  </div>
                  {selectedId === String(r.id) && (
                    <span style={{ color: 'var(--color-primary-light)', fontSize: '12px', fontWeight: 600 }}>Selected</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Analyze Button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
        <Button
          id="analyze-resume-btn"
          variant="primary"
          size="lg"
          loading={analyzing}
          onClick={handleAnalyze}
          disabled={!selectedId || analyzing}
        >
          {analyzing ? '🔍 Analyzing with AI…' : '🔍 Analyze Resume'}
        </Button>
      </div>

      {/* Analysis Results */}
      {analyzing && (
        <Card glass>
          <div className="loading-state">
            <span className="spinner spinner-dark" style={{ width: 40, height: 40, borderWidth: 3 }} />
            <p style={{ fontWeight: 600 }}>AI is analyzing your resume…</p>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>This may take 10–30 seconds</p>
          </div>
        </Card>
      )}

      {analysis && !analyzing && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Score Overview */}
          <Card style={{ display: 'flex', alignItems: 'center', gap: '40px', flexWrap: 'wrap' }}>
            <ScoreRing score={analysis.ats_score} size={180} label="ATS Score" />
            <div style={{ flex: 1, minWidth: '200px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px' }}>
                {analysis.ats_score >= 80 ? '🎉 Excellent Score!' : analysis.ats_score >= 60 ? '👍 Good Score' : '⚠️ Needs Improvement'}
              </h2>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px', fontSize: '14px' }}>
                {analysis.ats_score >= 80
                  ? 'Your resume is well-optimized for ATS systems.'
                  : analysis.ats_score >= 60
                  ? 'Your resume is decent but has room for improvement.'
                  : 'Your resume needs significant improvements to pass ATS filters.'}
              </p>
              {/* Progress bar */}
              <div style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-text-dim)', marginBottom: '6px' }}>
                  <span>ATS Compatibility</span>
                  <span>{analysis.ats_score.toFixed(0)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${analysis.ats_score}%` }} />
                </div>
              </div>
            </div>
          </Card>

          {/* Strengths & Weaknesses */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Card>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-success)', marginBottom: '16px' }}>
                ✅ Strengths
              </h3>
              <BulletList items={analysis.strengths} icon="✓" />
            </Card>
            <Card>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-danger)', marginBottom: '16px' }}>
                ❌ Weaknesses
              </h3>
              <BulletList items={analysis.weaknesses} icon="✗" />
            </Card>
          </div>

          {/* Keywords */}
          <Card>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>🔑 Keyword Analysis</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-success)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                  Present Keywords
                </p>
                <ChipList items={analysis.present_keywords} variant="success" />
              </div>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-danger)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                  Missing Keywords
                </p>
                <ChipList items={analysis.missing_keywords} variant="danger" />
              </div>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-primary-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                  Recommended
                </p>
                <ChipList items={analysis.recommended_keywords} variant="primary" />
              </div>
            </div>
          </Card>

          {/* Formatting Issues */}
          {analysis.formatting_issues?.length > 0 && (
            <Card>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-warning)', marginBottom: '16px' }}>
                ⚠️ Formatting Issues
              </h3>
              <BulletList items={analysis.formatting_issues} icon="⚠" />
            </Card>
          )}

          {/* Recommendations */}
          <Card style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary-light)', marginBottom: '16px' }}>
              💡 Recommendations
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {analysis.recommendations.map((rec, i) => (
                <div key={i} style={{
                  display: 'flex', gap: '12px', padding: '12px 14px',
                  background: 'var(--color-surface-2)', borderRadius: '8px',
                  fontSize: '14px',
                }}>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
