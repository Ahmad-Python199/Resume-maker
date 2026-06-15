import { useState } from 'react';
import { authApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage, getInitials } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';

const EXPERIENCE_LEVELS = ['Student', 'Entry Level (0-2 years)', 'Mid Level (2-5 years)', 'Senior (5-10 years)', 'Lead / Principal (10+ years)'];
const CAREER_FIELDS = ['Software Engineering', 'Data Science', 'Product Management', 'Design (UI/UX)', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Other'];

const Field = ({ label, id, children }) => (
  <div className="form-group">
    <label className="form-label" htmlFor={id}>{label}</label>
    {children}
  </div>
);

export default function Profile() {
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    career_field: user?.career_field || '',
    experience_level: user?.experience_level || '',
    desired_role: user?.desired_role || '',
    target_industry: user?.target_industry || '',
  });
  const [saving, setSaving]   = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState('');

  const handleChange = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    setError('');
    setSuccess(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await authApi.updateProfile(form);
      await refreshUser();
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-content animate-fade-in">
      <div style={{ marginBottom: '28px' }}>
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Manage your account and career preferences</p>
      </div>

      {/* Avatar + basic info */}
      <Card style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{
          width: '72px', height: '72px',
          background: 'var(--gradient-primary)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '26px', fontWeight: 800, color: 'white',
          boxShadow: 'var(--shadow-primary)', flexShrink: 0,
        }}>
          {getInitials(user?.name)}
        </div>
        <div>
          <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-text)' }}>{user?.name}</p>
          <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>{user?.email}</p>
          <p style={{ fontSize: '12px', color: 'var(--color-text-dim)', marginTop: '4px' }}>
            Member since {new Date(user?.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>
      </Card>

      {error   && <div className="alert alert-error"   style={{ marginBottom: '16px' }}>⚠️ {error}</div>}
      {success && <div className="alert alert-success" style={{ marginBottom: '16px' }}>✅ Profile updated successfully!</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Account Info */}
        <Card>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>👤 Account Information</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Field label="Full Name" id="profile-name">
              <input
                id="profile-name"
                className="form-input"
                value={form.name}
                onChange={e => handleChange('name', e.target.value)}
                placeholder="Your full name"
              />
            </Field>
            <Field label="Email Address" id="profile-email">
              <input
                id="profile-email"
                className="form-input"
                value={user?.email}
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
              <p style={{ fontSize: '11px', color: 'var(--color-text-dim)' }}>Email cannot be changed</p>
            </Field>
          </div>
        </Card>

        {/* Career Preferences */}
        <Card>
          <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '20px' }}>🎯 Career Preferences</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Field label="Career Field" id="profile-career-field">
              <select
                id="profile-career-field"
                className="form-input form-select"
                value={form.career_field}
                onChange={e => handleChange('career_field', e.target.value)}
              >
                <option value="">Select a field…</option>
                {CAREER_FIELDS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </Field>

            <Field label="Experience Level" id="profile-exp-level">
              <select
                id="profile-exp-level"
                className="form-input form-select"
                value={form.experience_level}
                onChange={e => handleChange('experience_level', e.target.value)}
              >
                <option value="">Select level…</option>
                {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>

            <Field label="Desired Role / Job Title" id="profile-desired-role">
              <input
                id="profile-desired-role"
                className="form-input"
                value={form.desired_role}
                onChange={e => handleChange('desired_role', e.target.value)}
                placeholder="e.g. Senior Software Engineer"
              />
            </Field>

            <Field label="Target Industry" id="profile-target-industry">
              <input
                id="profile-target-industry"
                className="form-input"
                value={form.target_industry}
                onChange={e => handleChange('target_industry', e.target.value)}
                placeholder="e.g. FinTech, Healthcare, E-commerce"
              />
            </Field>
          </div>
        </Card>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
        <Button id="save-profile-btn" variant="primary" loading={saving} onClick={handleSave} size="lg">
          {saving ? 'Saving…' : '💾 Save Profile'}
        </Button>
      </div>
    </div>
  );
}
