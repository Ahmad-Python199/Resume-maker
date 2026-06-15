import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatDate, scoreBadgeClass } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';

const STAT_CARDS = [
  { key: 'total_resumes',     icon: '📄', label: 'Total Resumes',    color: 'var(--color-primary)' },
  { key: 'total_analyzed',    icon: '🔍', label: 'Resumes Analyzed', color: 'var(--color-accent)' },
  { key: 'average_ats_score', icon: '📊', label: 'Avg ATS Score',    color: 'var(--color-success)', suffix: '%' },
  { key: 'improved_resumes',  icon: '🚀', label: 'Score ≥ 70',       color: 'var(--color-warning)' },
];

const QUICK_ACTIONS = [
  { icon: '📤', label: 'Upload Resume',   desc: 'Add a new resume',           to: '/analyzer',  variant: 'primary' },
  { icon: '🔍', label: 'Analyze Resume',  desc: 'Get your ATS score',         to: '/analyzer',  variant: 'secondary' },
  { icon: '🎯', label: 'Match Job',       desc: 'Compare with job posting',   to: '/job-match', variant: 'secondary' },
  { icon: '🏗️',  label: 'Build Resume',   desc: 'Create ATS-safe resume',     to: '/builder',   variant: 'secondary' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    aiApi.stats()
      .then(res => setStats(res.data))
      .catch(() => setStats({ total_resumes: 0, total_analyzed: 0, average_ats_score: 0, improved_resumes: 0, recent_resumes: [] }))
      .finally(() => setLoading(false));
  }, []);

  const getStatValue = (key, suffix = '') => {
    if (!stats) return '—';
    const v = stats[key];
    if (v === undefined || v === null) return '—';
    return `${key === 'average_ats_score' ? v.toFixed(0) : v}${suffix}`;
  };

  return (
    <div className="page-content animate-fade-in">
      {/* Welcome */}
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <h1 className="page-title">
            Welcome back, <span className="text-gradient">{user?.name?.split(' ')[0] || 'there'}</span> 👋
          </h1>
        </div>
        <p className="page-subtitle">
          {user?.desired_role
            ? `Working towards your goal: ${user.desired_role}`
            : 'Your AI-powered resume optimization hub'
          }
        </p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid" style={{ marginBottom: '32px' }}>
        {STAT_CARDS.map(({ key, icon, label, color, suffix = '' }) => (
          <div key={key} className="stat-card animate-fade-in">
            <div className="stat-card-icon" style={{ background: `${color}22` }}>
              <span style={{ fontSize: '20px' }}>{icon}</span>
            </div>
            <div>
              <div className="stat-card-value" style={{ color: loading ? 'var(--color-text-dim)' : color }}>
                {loading ? '…' : getStatValue(key, suffix)}
              </div>
              <div className="stat-card-label">{label}</div>
            </div>
            {/* Decorative glow */}
            <div style={{
              position: 'absolute', top: 0, right: 0,
              width: '80px', height: '80px',
              background: `radial-gradient(circle, ${color}15 0%, transparent 70%)`,
              borderRadius: '50%', transform: 'translate(20px, -20px)',
            }} />
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px', alignItems: 'start' }}>

        {/* Recent Resumes */}
        <div>
          <h2 className="section-title">Recent Resumes</h2>
          {loading ? (
            <Card>
              <div className="loading-state" style={{ padding: '40px' }}>
                <span className="spinner spinner-dark" />
                <span style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>Loading activity…</span>
              </div>
            </Card>
          ) : stats?.recent_resumes?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats.recent_resumes.map(r => (
                <Card
                  key={r.id}
                  onClick={() => navigate('/analyzer')}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '40px', height: '40px',
                      background: 'var(--color-primary-glow)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '10px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '18px', flexShrink: 0,
                    }}>📄</div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)', marginBottom: '2px' }}>
                        {r.filename}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-dim)' }}>
                        {formatDate(r.uploaded_at)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {r.ats_score !== null ? (
                      <span className={`badge ${scoreBadgeClass(r.ats_score)}`}>
                        {r.ats_score.toFixed(0)} ATS
                      </span>
                    ) : (
                      <span className="badge" style={{ background: 'var(--color-surface-3)', color: 'var(--color-text-dim)' }}>
                        Not Analyzed
                      </span>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <div className="empty-state">
                <span className="empty-state-icon">📭</span>
                <p className="empty-state-title">No resumes yet</p>
                <p className="empty-state-desc">Upload your first resume to get started with AI analysis</p>
                <Button id="dashboard-upload-btn" onClick={() => navigate('/analyzer')}>
                  Upload Resume
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="section-title">Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {QUICK_ACTIONS.map(({ icon, label, desc, to, variant }) => (
              <Card
                key={label}
                onClick={() => navigate(to)}
                style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px' }}
              >
                <div style={{
                  width: '42px', height: '42px',
                  background: variant === 'primary' ? 'var(--gradient-primary)' : 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '10px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', flexShrink: 0,
                  boxShadow: variant === 'primary' ? 'var(--shadow-primary)' : 'none',
                }}>{icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-text)' }}>{label}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-dim)' }}>{desc}</div>
                </div>
                <span style={{ color: 'var(--color-text-dim)', fontSize: '16px' }}>›</span>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
