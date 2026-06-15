import { useState, useEffect } from 'react';
import { resumeApi, aiApi } from '../services/api';
import { getErrorMessage } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';

const Section = ({ title, before, after }) => (
  <Card>
    <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>{title}</h3>
    <div className="before-after">
      <div className="before-box">
        <p className="box-label box-label-before">✗ Before</p>
        <p style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--color-text-muted)', whiteSpace: 'pre-wrap' }}>
          {before || 'Not found in resume'}
        </p>
      </div>
      <div className="after-box">
        <p className="box-label box-label-after">✓ After (Optimized)</p>
        <p style={{ fontSize: '13px', lineHeight: 1.7, color: 'var(--color-text)', whiteSpace: 'pre-wrap' }}>
          {after || 'No improvement generated'}
        </p>
      </div>
    </div>
  </Card>
);

export default function Optimizer() {
  const [resumes, setResumes]   = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');

  useEffect(() => {
    resumeApi.list().then(res => setResumes(res.data)).catch(() => {});
  }, []);

  const handleOptimize = async () => {
    if (!selectedId) { setError('Please select a resume first.'); return; }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await aiApi.optimize(Number(selectedId));
      setResult(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content animate-fade-in">
      <div style={{ marginBottom: '28px' }}>
        <h1 className="page-title">AI Resume Optimizer</h1>
        <p className="page-subtitle">Let AI rewrite your resume sections with stronger language and ATS-friendly formatting</p>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>⚠️ {error}</div>}

      {/* Resume Selector */}
      <Card style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>📄 Select Resume to Optimize</h3>
        {resumes.length === 0 ? (
          <div className="empty-state" style={{ padding: '24px' }}>
            <span style={{ opacity: 0.4, fontSize: '28px' }}>📭</span>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>Upload a resume in the Analyzer tab first</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {resumes.map(r => (
              <div
                key={r.id}
                onClick={() => { setSelectedId(String(r.id)); setResult(null); }}
                style={{
                  padding: '10px 16px',
                  background: selectedId === String(r.id) ? 'var(--color-primary-glow)' : 'var(--color-surface-2)',
                  border: `1px solid ${selectedId === String(r.id) ? 'rgba(99,102,241,0.4)' : 'var(--color-border)'}`,
                  borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s',
                  display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600,
                }}
              >
                <span>📄</span>
                {r.filename}
                {selectedId === String(r.id) && <span style={{ color: 'var(--color-primary-light)' }}>✓</span>}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* What will be optimized */}
      {!result && !loading && (
        <Card glass style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>✨ What gets optimized</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {[
              { icon: '📝', label: 'Professional Summary', desc: 'Rewritten with strong opening' },
              { icon: '💼', label: 'Experience', desc: 'Action verbs & quantified impact' },
              { icon: '🛠️', label: 'Skills', desc: 'Technical & soft skills list' },
              { icon: '🚀', label: 'Projects', desc: 'Clear description & impact' },
            ].map(({ icon, label, desc }) => (
              <div key={label} style={{
                padding: '14px', background: 'var(--color-surface-2)',
                border: '1px solid var(--color-border)', borderRadius: '10px',
              }}>
                <div style={{ fontSize: '22px', marginBottom: '6px' }}>{icon}</div>
                <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '2px' }}>{label}</div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>{desc}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Optimize Button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
        <Button
          id="optimize-resume-btn"
          variant="primary"
          size="lg"
          loading={loading}
          onClick={handleOptimize}
          disabled={!selectedId || loading}
        >
          {loading ? '✨ Optimizing…' : '✨ Optimize with AI'}
        </Button>
      </div>

      {/* Loading */}
      {loading && (
        <Card glass>
          <div className="loading-state">
            <span className="spinner spinner-dark" style={{ width: 40, height: 40, borderWidth: 3 }} />
            <p style={{ fontWeight: 600 }}>AI is rewriting your resume…</p>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>This may take 20–40 seconds</p>
          </div>
        </Card>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="alert alert-success">
            🎉 Optimization complete! Review the improvements below and copy what you need.
          </div>

          <Section
            title="📝 Professional Summary"
            before={result.professional_summary?.before}
            after={result.professional_summary?.after}
          />

          <Section
            title="💼 Experience"
            before={result.experience?.before}
            after={result.experience?.after}
          />

          {/* Skills */}
          <Card>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>🛠️ Recommended Skills</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                  Technical Skills
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(result.skills?.technical || []).map((s, i) => (
                    <span key={i} className="chip chip-primary">{s}</span>
                  ))}
                </div>
              </div>
              <div>
                <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-success)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                  Soft Skills
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {(result.skills?.soft || []).map((s, i) => (
                    <span key={i} className="chip chip-success">{s}</span>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Section
            title="🚀 Projects"
            before={result.projects?.before}
            after={result.projects?.after}
          />

          {/* Tips */}
          <Card style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary-light)', marginBottom: '16px' }}>
              💡 Personalized Recommendations
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(result.recommendations || []).map((rec, i) => (
                <div key={i} style={{
                  display: 'flex', gap: '12px', padding: '12px 14px',
                  background: 'var(--color-surface-2)', borderRadius: '8px', fontSize: '14px',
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
