import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/helpers';
import Button from '../components/Button';

const Field = ({ id, label, name, type = 'text', placeholder, autoComplete, form, onChange, errors }) => (
  <div className="form-group">
    <label className="form-label" htmlFor={id}>{label}</label>
    <input
      id={id}
      className="form-input"
      type={type}
      name={name}
      value={form[name]}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      style={errors[name] ? { borderColor: 'var(--color-danger)' } : {}}
    />
    {errors[name] && <span className="form-error">⚠ {errors[name]}</span>}
  </div>
);

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm]     = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading]   = useState(false);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters.';
    if (!form.email) errs.email = 'Email is required.';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters.';
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setApiError('');

    try {
      const res = await authApi.signup({ name: form.name, email: form.email, password: form.password });
      login(res.data.access_token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-scale-in">
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '52px', height: '52px',
            background: 'var(--gradient-accent)',
            borderRadius: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '24px', margin: '0 auto 16px',
            boxShadow: '0 4px 20px rgba(6,182,212,0.3)',
          }}>✨</div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>Create your account</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>
            Start optimizing your resume with AI
          </p>
        </div>

        {apiError && (
          <div className="alert alert-error" style={{ marginBottom: '20px' }}>
            ⚠️ {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Field id="signup-name"     label="Full name"        name="name"     placeholder="Jane Smith" autoComplete="name" form={form} onChange={handleChange} errors={errors} />
          <Field id="signup-email"    label="Email address"    name="email"    type="email"    placeholder="you@example.com" autoComplete="email" form={form} onChange={handleChange} errors={errors} />
          <Field id="signup-password" label="Password"         name="password" type="password" placeholder="Min 6 characters" autoComplete="new-password" form={form} onChange={handleChange} errors={errors} />
          <Field id="signup-confirm"  label="Confirm password" name="confirm"  type="password" placeholder="Repeat password" autoComplete="new-password" form={form} onChange={handleChange} errors={errors} />

          <Button
            id="signup-submit-btn"
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            style={{ width: '100%', marginTop: '4px' }}
          >
            {loading ? 'Creating account…' : 'Create account →'}
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-primary-light)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
