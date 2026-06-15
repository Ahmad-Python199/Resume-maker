import { useState, useEffect } from 'react';
import { resumeApi, aiApi } from '../services/api';
import { getErrorMessage } from '../utils/helpers';
import ScoreRing from '../components/ScoreRing';
import Card from '../components/Card';
import Button from '../components/Button';

const SkillChip = ({ skill, matched }) => (
  <span className={`chip ${matched ? 'chip-success' : 'chip-danger'}`}>
    {matched ? '✓' : '✗'} {skill}
  </span>
);

export default function JobMatch() {
  const [resumes, setResumes]   = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [jobDesc, setJobDesc]   = useState('');
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');

  useEffect(() => {
    resumeApi.list().then(res => setResumes(res.data)).catch(() => {});
  }, []);

  const handleMatch = async () => {
    if (!selectedId) { setError('Please select a resume.'); return; }
    if (jobDesc.trim().length < 50) { setError('Please paste a job description (at least 50 characters).'); return; }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await aiApi.matchJob({ resume_id: Number(selectedId), job_description: jobDesc });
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
        <h1 className="page-title">Job Description Match</h1>
        <p className="page-subtitle">Compare your resume against a job posting and see your compatibility score</p>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>⚠️ {error}</div>}

      {/* Input Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Resume selector */}
        <Card>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>📄 Select Your Resume</h3>
          {resumes.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 16px' }}>
              <span style={{ opacity: 0.4, fontSize: '28px' }}>📭</span>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>No resumes — upload one first</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {resumes.map(r => (
                <div
                  key={r.id}
                  onClick={() => setSelectedId(String(r.id))}
                  style={{
                    padding: '10px 14px',
                    background: selectedId === String(r.id) ? 'var(--color-primary-glow)' : 'var(--color-surface-2)',
                    border: `1px solid ${selectedId === String(r.id) ? 'rgba(99,102,241,0.4)' : 'var(--color-border)'}`,
                    borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s',
                    display: 'flex', alignItems: 'center', gap: '10px',
                  }}
                >
                  <span>📄</span>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>{r.filename}</span>
                  {selectedId === String(r.id) && (
                    <span style={{ marginLeft: 'auto', color: 'var(--color-primary-light)', fontSize: '12px', fontWeight: 700 }}>✓</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Job description */}
        <Card>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px' }}>🎯 Paste Job Description</h3>
          <textarea
            id="job-description-textarea"
            className="form-input form-textarea"
            value={jobDesc}
            onChange={e => { setJobDesc(e.target.value); setError(''); }}
            placeholder="Paste the full job description here...&#10;&#10;Include requirements, responsibilities, and qualifications for best results."
            style={{ minHeight: '200px', fontSize: '13px' }}
          />
          <p style={{ fontSize: '11px', color: 'var(--color-text-dim)', marginTop: '8px' }}>
            {jobDesc.trim().length} characters — minimum 50 required
          </p>
        </Card>
      </div>

      {/* Match Button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
        <Button
          id="match-job-btn"
          variant="accent"
          size="lg"
          loading={loading}
          onClick={handleMatch}
          disabled={!selectedId || jobDesc.trim().length < 50}
        >
          {loading ? '🔍 Matching with AI…' : '🎯 Match Job Description'}
        </Button>
      </div>

      {/* Loading state */}
      {loading && (
        <Card glass>
          <div className="loading-state">
            <span className="spinner spinner-dark" style={{ width: 40, height: 40, borderWidth: 3 }} />
            <p style={{ fontWeight: 600 }}>AI is comparing your resume…</p>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>This may take 10–30 seconds</p>
          </div>
        </Card>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Match Score */}
          <Card style={{ display: 'flex', alignItems: 'center', gap: '40px', flexWrap: 'wrap' }}>
            <ScoreRing score={result.match_score} size={180} label="Match Score" />
            <div style={{ flex: 1, minWidth: '200px' }}>
              <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '8px' }}>
                {result.match_score >= 80 ? '🎉 Strong Match!' : result.match_score >= 60 ? '👍 Good Match' : '⚠️ Low Match'}
              </h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginBottom: '16px' }}>
                {result.summary}
              </p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${result.match_score}%` }} />
              </div>
            </div>
          </Card>

          {/* Skills */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <Card>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-success)', marginBottom: '14px' }}>
                ✅ Matched Skills ({result.matched_skills.length})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {result.matched_skills.length === 0
                  ? <p style={{ color: 'var(--color-text-dim)', fontSize: '13px' }}>No matches found</p>
                  : result.matched_skills.map((s, i) => <SkillChip key={i} skill={s} matched={true} />)
                }
              </div>
            </Card>
            <Card>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-danger)', marginBottom: '14px' }}>
                ❌ Missing Skills ({result.missing_skills.length})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {result.missing_skills.length === 0
                  ? <p style={{ color: 'var(--color-text-dim)', fontSize: '13px' }}>All skills matched!</p>
                  : result.missing_skills.map((s, i) => <SkillChip key={i} skill={s} matched={false} />)
                }
              </div>
            </Card>
          </div>

          {/* Recommendations */}
          <Card style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary-light)', marginBottom: '16px' }}>
              💡 How to Improve Your Match
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {result.recommendations.map((rec, i) => (
                <div key={i} style={{
                  display: 'flex', gap: '12px', padding: '12px 14px',
                  background: 'var(--color-surface-2)', borderRadius: '8px', fontSize: '14px',
                }}>
                  <span style={{ color: 'var(--color-accent)', fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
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
