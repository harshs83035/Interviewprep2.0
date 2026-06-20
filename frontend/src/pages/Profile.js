import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ROLES = ['Software Engineer', 'MERN Developer', 'Data Analyst', 'Python Developer', 'Java Developer', 'ML Engineer', 'Full Stack Developer', 'Product Manager'];
const SKILLS_LIST = ['React', 'Node.js', 'MongoDB', 'Express', 'Python', 'Java', 'SQL', 'Machine Learning', 'Data Structures', 'System Design', 'REST APIs', 'Git', 'Docker', 'AWS', 'TypeScript', 'Redux'];

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    education: user?.education || '',
    experienceLevel: user?.experienceLevel || 'fresher',
    targetJobRole: user?.targetJobRole || '',
    skills: user?.skills || [],
  });
  const [loading, setLoading] = useState(false);

  const toggleSkill = (s) =>
    setForm(f => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter(x => x !== s) : [...f.skills, s] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Keep your profile updated for better AI recommendations</p>
      </div>

      {/* Avatar card */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: '1.5rem' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 800, fontSize: 26 }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{user?.name}</div>
          <div style={{ color: 'var(--text2)', fontSize: 14 }}>{user?.email}</div>
          <div style={{ marginTop: 4 }}>
            <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{user?.role}</span>
            {user?.interviewStreak > 0 && (
              <span style={{ background: '#fef3c7', color: '#92400e', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, marginLeft: 6 }}>🔥 {user.interviewStreak} day streak</span>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label>Full Name</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Education</label>
              <input value={form.education} onChange={e => setForm({...form, education: e.target.value})} placeholder="e.g. MCA, CSVTU 2025" />
            </div>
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
            <label>Skills</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {SKILLS_LIST.map(s => (
                <button type="button" key={s} onClick={() => toggleSkill(s)}
                  style={{ padding: '5px 14px', borderRadius: 20, fontSize: 13, border: '1px solid', cursor: 'pointer', transition: 'all .15s',
                    borderColor: form.skills.includes(s) ? 'var(--primary)' : 'var(--border)',
                    background: form.skills.includes(s) ? 'var(--primary-light)' : 'transparent',
                    color: form.skills.includes(s) ? 'var(--primary)' : 'var(--text2)' }}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
