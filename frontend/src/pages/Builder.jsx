import { useState } from 'react';
import { aiApi } from '../services/api';
import { getErrorMessage } from '../utils/helpers';
import Card from '../components/Card';
import Button from '../components/Button';

/* ── Initial empty state for all sections ─────────────────────────────── */
const EMPTY = {
  personal_info: { full_name: '', email: '', phone: '', location: '', linkedin: '', github: '' },
  professional_summary: '',
  skills: { technical: '', soft: '' },
  experience: [{ title: '', company: '', location: '', start_date: '', end_date: '', bullets: '' }],
  projects: [{ name: '', tech_stack: '', description: '' }],
  education: [{ degree: '', institution: '', graduation_year: '' }],
  certifications: [{ name: '', issuer: '', year: '' }],
};

/* ── Section toggle tab ───────────────────────────────────────────────── */
const SECTIONS = ['Personal', 'Summary', 'Skills', 'Experience', 'Projects', 'Education', 'Certifications'];

const Input = ({ label, value, onChange, placeholder, id }) => (
  <div className="form-group">
    {label && <label className="form-label" htmlFor={id}>{label}</label>}
    <input id={id} className="form-input" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
  </div>
);

const Preview = ({ form }) => {
  const p = form.personal_info;
  const skills = {
    technical: form.skills.technical.split(',').map(s => s.trim()).filter(Boolean),
    soft: form.skills.soft.split(',').map(s => s.trim()).filter(Boolean),
  };

  return (
    <div id="resume-preview" style={{
      background: 'white', color: '#111', padding: '32px', borderRadius: '12px',
      fontFamily: 'Arial, sans-serif', fontSize: '11pt', lineHeight: 1.6,
    }}>
      {/* Header */}
      <h1 style={{ margin: 0, fontSize: '22pt', color: '#1a1a2e' }}>{p.full_name || 'Your Name'}</h1>
      <p style={{ fontSize: '9pt', color: '#555', marginBottom: '16px' }}>
        {[p.email, p.phone, p.location, p.linkedin, p.github].filter(Boolean).join(' | ')}
      </p>
      {/* Summary */}
      {form.professional_summary && (
        <>
          <h2 style={{ fontSize: '11pt', textTransform: 'uppercase', borderBottom: '1.5px solid #333', paddingBottom: '2px', margin: '12px 0 6px' }}>
            Professional Summary
          </h2>
          <p style={{ fontSize: '10pt' }}>{form.professional_summary}</p>
        </>
      )}
      {/* Skills */}
      {(skills.technical.length > 0 || skills.soft.length > 0) && (
        <>
          <h2 style={{ fontSize: '11pt', textTransform: 'uppercase', borderBottom: '1.5px solid #333', paddingBottom: '2px', margin: '12px 0 6px' }}>
            Skills
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {[...skills.technical, ...skills.soft].map((s, i) => (
              <span key={i} style={{ background: '#f0f0f0', padding: '2px 8px', borderRadius: '3px', fontSize: '9pt' }}>{s}</span>
            ))}
          </div>
        </>
      )}
      {/* Experience */}
      {form.experience.some(e => e.title) && (
        <>
          <h2 style={{ fontSize: '11pt', textTransform: 'uppercase', borderBottom: '1.5px solid #333', paddingBottom: '2px', margin: '12px 0 6px' }}>
            Experience
          </h2>
          {form.experience.filter(e => e.title).map((exp, i) => (
            <div key={i} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{exp.title}</strong>
                <span style={{ color: '#555', fontSize: '9pt' }}>{exp.start_date} – {exp.end_date || 'Present'}</span>
              </div>
              <div style={{ color: '#555', fontSize: '9pt' }}>{exp.company}{exp.location ? `, ${exp.location}` : ''}</div>
              <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
                {exp.bullets.split('\n').filter(b => b.trim()).map((b, j) => (
                  <li key={j} style={{ marginBottom: '2px', fontSize: '10pt' }}>{b.trim()}</li>
                ))}
              </ul>
            </div>
          ))}
        </>
      )}
      {/* Projects */}
      {form.projects.some(p => p.name) && (
        <>
          <h2 style={{ fontSize: '11pt', textTransform: 'uppercase', borderBottom: '1.5px solid #333', paddingBottom: '2px', margin: '12px 0 6px' }}>
            Projects
          </h2>
          {form.projects.filter(p => p.name).map((proj, i) => (
            <div key={i} style={{ marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <strong>{proj.name}</strong>
                <span style={{ color: '#555', fontSize: '9pt' }}>{proj.tech_stack}</span>
              </div>
              <p style={{ margin: '2px 0', fontSize: '10pt' }}>{proj.description}</p>
            </div>
          ))}
        </>
      )}
      {/* Education */}
      {form.education.some(e => e.degree) && (
        <>
          <h2 style={{ fontSize: '11pt', textTransform: 'uppercase', borderBottom: '1.5px solid #333', paddingBottom: '2px', margin: '12px 0 6px' }}>
            Education
          </h2>
          {form.education.filter(e => e.degree).map((edu, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <div>
                <strong>{edu.degree}</strong>
                <div style={{ color: '#555', fontSize: '9pt' }}>{edu.institution}</div>
              </div>
              <span style={{ color: '#555', fontSize: '9pt' }}>{edu.graduation_year}</span>
            </div>
          ))}
        </>
      )}
      {/* Certifications */}
      {form.certifications.some(c => c.name) && (
        <>
          <h2 style={{ fontSize: '11pt', textTransform: 'uppercase', borderBottom: '1.5px solid #333', paddingBottom: '2px', margin: '12px 0 6px' }}>
            Certifications
          </h2>
          <ul style={{ margin: 0, paddingLeft: '18px' }}>
            {form.certifications.filter(c => c.name).map((cert, i) => (
              <li key={i} style={{ fontSize: '10pt', marginBottom: '2px' }}>
                <strong>{cert.name}</strong>
                {cert.issuer ? ` — ${cert.issuer}` : ''}{cert.year ? ` (${cert.year})` : ''}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default function Builder() {
  const [activeSection, setActiveSection] = useState('Personal');
  const [form, setForm] = useState(EMPTY);
  const [versionName, setVersionName] = useState('');
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState('');
  const [preview, setPreview] = useState(false);

  /* ── Helpers ─────────────────────────────────────────────────────────── */
  const updatePersonal = (field, val) =>
    setForm(f => ({ ...f, personal_info: { ...f.personal_info, [field]: val } }));

  const addExp = () => setForm(f => ({
    ...f,
    experience: [...f.experience, { title: '', company: '', location: '', start_date: '', end_date: '', bullets: '' }],
  }));

  const updateExp = (i, field, val) => setForm(f => {
    const exp = [...f.experience];
    exp[i] = { ...exp[i], [field]: val };
    return { ...f, experience: exp };
  });

  const addProject = () => setForm(f => ({
    ...f,
    projects: [...f.projects, { name: '', tech_stack: '', description: '' }],
  }));

  const updateProject = (i, field, val) => setForm(f => {
    const proj = [...f.projects];
    proj[i] = { ...proj[i], [field]: val };
    return { ...f, projects: proj };
  });

  const addEdu = () => setForm(f => ({
    ...f,
    education: [...f.education, { degree: '', institution: '', graduation_year: '' }],
  }));

  const updateEdu = (i, field, val) => setForm(f => {
    const edu = [...f.education];
    edu[i] = { ...edu[i], [field]: val };
    return { ...f, education: edu };
  });

  const addCert = () => setForm(f => ({
    ...f,
    certifications: [...f.certifications, { name: '', issuer: '', year: '' }],
  }));

  const updateCert = (i, field, val) => setForm(f => {
    const certs = [...f.certifications];
    certs[i] = { ...certs[i], [field]: val };
    return { ...f, certifications: certs };
  });

  /* Build the payload for saving */
  const buildPayload = () => ({
    personal_info: form.personal_info,
    professional_summary: form.professional_summary,
    skills: {
      technical: form.skills.technical.split(',').map(s => s.trim()).filter(Boolean),
      soft: form.skills.soft.split(',').map(s => s.trim()).filter(Boolean),
    },
    experience: form.experience.map(e => ({
      ...e,
      bullets: e.bullets.split('\n').map(b => b.trim()).filter(Boolean),
    })),
    projects: form.projects,
    education: form.education,
    certifications: form.certifications,
  });

  const handleSave = async () => {
    if (!versionName.trim()) { setError('Please enter a version name.'); return; }
    setSaving(true);
    setError('');
    try {
      await aiApi.saveBuilder({ version_name: versionName.trim(), content: buildPayload() });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => window.print();



  /* ── Section renderers ──────────────────────────────────────────────── */
  const renderSection = () => {
    switch (activeSection) {
      case 'Personal':
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <Input id="b-name"     label="Full Name"   value={form.personal_info.full_name} onChange={v => updatePersonal('full_name', v)} placeholder="Jane Smith" />
            <Input id="b-email"    label="Email"       value={form.personal_info.email}     onChange={v => updatePersonal('email', v)}     placeholder="jane@email.com" />
            <Input id="b-phone"    label="Phone"       value={form.personal_info.phone}     onChange={v => updatePersonal('phone', v)}     placeholder="+1 (555) 000-0000" />
            <Input id="b-location" label="Location"    value={form.personal_info.location}  onChange={v => updatePersonal('location', v)}  placeholder="New York, NY" />
            <Input id="b-linkedin" label="LinkedIn URL" value={form.personal_info.linkedin} onChange={v => updatePersonal('linkedin', v)}  placeholder="linkedin.com/in/jane" />
            <Input id="b-github"   label="GitHub URL"  value={form.personal_info.github}    onChange={v => updatePersonal('github', v)}    placeholder="github.com/jane" />
          </div>
        );

      case 'Summary':
        return (
          <div className="form-group">
            <label className="form-label" htmlFor="b-summary">Professional Summary</label>
            <textarea
              id="b-summary"
              className="form-input form-textarea"
              value={form.professional_summary}
              onChange={e => setForm(f => ({ ...f, professional_summary: e.target.value }))}
              placeholder="Write a compelling 2–3 sentence summary of your professional background and goals..."
              style={{ minHeight: '160px' }}
            />
          </div>
        );

      case 'Skills':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="b-tech-skills">Technical Skills <span style={{ color: 'var(--color-text-dim)', fontWeight: 400 }}>(comma-separated)</span></label>
              <textarea id="b-tech-skills" className="form-input form-textarea" value={form.skills.technical}
                onChange={e => setForm(f => ({ ...f, skills: { ...f.skills, technical: e.target.value } }))}
                placeholder="Python, React, SQL, Docker, AWS..." style={{ minHeight: '100px' }} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="b-soft-skills">Soft Skills <span style={{ color: 'var(--color-text-dim)', fontWeight: 400 }}>(comma-separated)</span></label>
              <textarea id="b-soft-skills" className="form-input form-textarea" value={form.skills.soft}
                onChange={e => setForm(f => ({ ...f, skills: { ...f.skills, soft: e.target.value } }))}
                placeholder="Leadership, Communication, Problem-solving..." style={{ minHeight: '100px' }} />
            </div>
          </div>
        );

      case 'Experience':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {form.experience.map((exp, i) => (
              <div key={i} style={{ padding: '16px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '12px' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-primary-light)', marginBottom: '14px' }}>
                  Experience #{i + 1}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <Input id={`exp-title-${i}`}   label="Job Title"    value={exp.title}      onChange={v => updateExp(i, 'title', v)}      placeholder="Software Engineer" />
                  <Input id={`exp-company-${i}`} label="Company"      value={exp.company}    onChange={v => updateExp(i, 'company', v)}    placeholder="Acme Corp" />
                  <Input id={`exp-loc-${i}`}     label="Location"     value={exp.location}   onChange={v => updateExp(i, 'location', v)}   placeholder="New York, NY" />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <Input id={`exp-start-${i}`} label="Start" value={exp.start_date} onChange={v => updateExp(i, 'start_date', v)} placeholder="Jan 2022" />
                    <Input id={`exp-end-${i}`}   label="End"   value={exp.end_date}   onChange={v => updateExp(i, 'end_date', v)}   placeholder="Present" />
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: '12px' }}>
                  <label className="form-label" htmlFor={`exp-bullets-${i}`}>Bullet Points <span style={{ color: 'var(--color-text-dim)', fontWeight: 400 }}>(one per line)</span></label>
                  <textarea id={`exp-bullets-${i}`} className="form-input form-textarea"
                    value={exp.bullets} onChange={e => updateExp(i, 'bullets', e.target.value)}
                    placeholder="Developed a scalable API that reduced latency by 40%&#10;Led a team of 5 engineers to deliver features on time"
                    style={{ minHeight: '120px', fontSize: '13px' }} />
                </div>
              </div>
            ))}
            <Button id="add-exp-btn" variant="secondary" onClick={addExp} style={{ alignSelf: 'flex-start' }}>
              + Add Experience
            </Button>
          </div>
        );

      case 'Projects':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {form.projects.map((proj, i) => (
              <div key={i} style={{ padding: '16px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '12px' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-accent)', marginBottom: '14px' }}>Project #{i + 1}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <Input id={`proj-name-${i}`} label="Project Name"  value={proj.name}       onChange={v => updateProject(i, 'name', v)}       placeholder="ResumeAI" />
                  <Input id={`proj-tech-${i}`} label="Tech Stack"    value={proj.tech_stack}  onChange={v => updateProject(i, 'tech_stack', v)}  placeholder="React, FastAPI, Python" />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor={`proj-desc-${i}`}>Description</label>
                  <textarea id={`proj-desc-${i}`} className="form-input form-textarea"
                    value={proj.description} onChange={e => updateProject(i, 'description', e.target.value)}
                    placeholder="Built an AI-powered platform that..."
                    style={{ minHeight: '100px', fontSize: '13px' }} />
                </div>
              </div>
            ))}
            <Button id="add-project-btn" variant="secondary" onClick={addProject} style={{ alignSelf: 'flex-start' }}>
              + Add Project
            </Button>
          </div>
        );

      case 'Education':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {form.education.map((edu, i) => (
              <div key={i} style={{ padding: '16px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '12px' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-warning)', marginBottom: '14px' }}>Education #{i + 1}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <Input id={`edu-degree-${i}`} label="Degree"           value={edu.degree}          onChange={v => updateEdu(i, 'degree', v)}          placeholder="B.S. Computer Science" />
                  <Input id={`edu-inst-${i}`}   label="Institution"      value={edu.institution}     onChange={v => updateEdu(i, 'institution', v)}     placeholder="MIT" />
                  <Input id={`edu-year-${i}`}   label="Graduation Year"  value={edu.graduation_year} onChange={v => updateEdu(i, 'graduation_year', v)} placeholder="2024" />
                </div>
              </div>
            ))}
            <Button id="add-edu-btn" variant="secondary" onClick={addEdu} style={{ alignSelf: 'flex-start' }}>
              + Add Education
            </Button>
          </div>
        );

      case 'Certifications':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {form.certifications.map((cert, i) => (
              <div key={i} style={{ padding: '16px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', borderRadius: '12px' }}>
                <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-success)', marginBottom: '14px' }}>Certification #{i + 1}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <Input id={`cert-name-${i}`}   label="Certification Name" value={cert.name}   onChange={v => updateCert(i, 'name', v)}   placeholder="AWS Solutions Architect" />
                  <Input id={`cert-issuer-${i}`} label="Issuer"             value={cert.issuer} onChange={v => updateCert(i, 'issuer', v)} placeholder="Amazon" />
                  <Input id={`cert-year-${i}`}   label="Year"               value={cert.year}   onChange={v => updateCert(i, 'year', v)}   placeholder="2023" />
                </div>
              </div>
            ))}
            <Button id="add-cert-btn" variant="secondary" onClick={addCert} style={{ alignSelf: 'flex-start' }}>
              + Add Certification
            </Button>
          </div>
        );

      default: return null;
    }
  };



  return (
    <div className="page-content animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="page-title">Resume Builder</h1>
          <p className="page-subtitle">Build an ATS-safe resume from scratch</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button id="toggle-preview-btn" variant="secondary" onClick={() => setPreview(p => !p)}>
            {preview ? '✏️ Edit' : '👁️ Preview'}
          </Button>
          <Button id="print-resume-btn" variant="secondary" onClick={handlePrint}>
            🖨️ Print/PDF
          </Button>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '16px' }}>⚠️ {error}</div>}
      {saved && <div className="alert alert-success" style={{ marginBottom: '16px' }}>✅ Resume saved successfully!</div>}

      {preview ? (
        <Preview form={form} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '20px', alignItems: 'start' }}>
          {/* Section Nav */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {SECTIONS.map(sec => (
              <button
                key={sec}
                id={`builder-tab-${sec.toLowerCase()}`}
                onClick={() => setActiveSection(sec)}
                style={{
                  padding: '10px 14px',
                  background: activeSection === sec ? 'var(--color-primary-glow)' : 'transparent',
                  border: `1px solid ${activeSection === sec ? 'rgba(99,102,241,0.4)' : 'transparent'}`,
                  borderRadius: '8px',
                  color: activeSection === sec ? 'var(--color-primary-light)' : 'var(--color-text-muted)',
                  fontSize: '13px', fontWeight: 600,
                  textAlign: 'left', cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                {sec}
              </button>
            ))}
          </div>

          {/* Form */}
          <Card>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: 'var(--color-primary-light)' }}>
              {activeSection}
            </h3>
            {renderSection()}
          </Card>
        </div>
      )}

      {/* Save Section */}
      {!preview && (
        <Card style={{ marginTop: '20px', display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label" htmlFor="version-name-input">Version Name</label>
            <input
              id="version-name-input"
              className="form-input"
              value={versionName}
              onChange={e => setVersionName(e.target.value)}
              placeholder='e.g. "Software Engineer v2" or "Data Science Role"'
            />
          </div>
          <Button id="save-resume-btn" variant="primary" loading={saving} onClick={handleSave}>
            💾 Save Resume
          </Button>
        </Card>
      )}
    </div>
  );
}
