import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLES = ['Software Engineer', 'MERN Developer', 'Data Analyst', 'Python Developer', 'Java Developer', 'ML Engineer', 'Full Stack Developer'];
const SKILLS_LIST = ['React', 'Node.js', 'MongoDB', 'Express', 'Python', 'Java', 'SQL', 'Machine Learning', 'Data Structures', 'System Design', 'REST APIs', 'Git'];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', targetJobRole: '', experienceLevel: 'fresher', skills: [] });
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const toggleSkill = (s) => setForm(f => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter(x => x !== s) : [...f.skills, s] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await register(form);
    if (res.success) navigate('/dashboard');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '2rem 1rem' }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 18, margin: '0 auto 12px' }}>IP</div>
          <h1 style={{ fontSize: 22, fontWeight: 700 }}>Create account</h1>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label>Full Name *</label>
                <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Your name" />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="you@example.com" />
              </div>
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input type="password" required minLength={6} value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="At least 6 characters" />
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Target Job Role</label>
                <select value={form.targetJobRole} onChange={e => setForm({...form, targetJobRole: e.target.value})}>
                  <option value="">Select...</option>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Experience Level</label>
                <select value={form.experienceLevel} onChange={e => setForm({...form, experienceLevel: e.target.value})}>
                  <option value="fresher">Fresher</option>
                  <option value="junior">Junior (1-2 yrs)</option>
                  <option value="mid">Mid (3-5 yrs)</option>
                  <option value="senior">Senior (5+ yrs)</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Skills (select all that apply)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                {SKILLS_LIST.map(s => (
                  <button type="button" key={s} onClick={() => toggleSkill(s)} style={{ padding: '4px 12px', borderRadius: 20, fontSize: 13, border: '1px solid', borderColor: form.skills.includes(s) ? 'var(--primary)' : 'var(--border)', background: form.skills.includes(s) ? 'var(--primary-light)' : 'transparent', color: form.skills.includes(s) ? 'var(--primary)' : 'var(--text2)', cursor: 'pointer' }}>{s}</button>
                ))}
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: 14, color: 'var(--text2)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
