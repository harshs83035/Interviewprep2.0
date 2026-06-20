import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { reportAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiTrendingUp, FiAlertTriangle, FiBook } from 'react-icons/fi';

const ROLES = ['Software Engineer', 'MERN Developer', 'Data Analyst', 'Python Developer', 'Java Developer', 'ML Engineer', 'Full Stack Developer'];

export default function SkillGap() {
  const { user } = useAuth();
  const [targetRole, setTargetRole] = useState(user?.targetJobRole || '');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const analyze = async () => {
    if (!targetRole) return toast.error('Select a target role');
    setLoading(true);
    try {
      const { data } = await reportAPI.skillGap({ targetRole, userSkills: user?.skills || [] });
      setAnalysis(data.analysis);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Skill Gap Analysis</h1>
        <p>Discover what skills you need to land your target role</p>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 200 }}>
            <label>Target Job Role</label>
            <select value={targetRole} onChange={e => setTargetRole(e.target.value)}>
              <option value="">Select target role...</option>
              {ROLES.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <button onClick={analyze} disabled={loading} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} />Analyzing...</> : <><FiTrendingUp />Analyze Gap</>}
          </button>
        </div>

        {user?.skills?.length > 0 && (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 6 }}>Your current skills:</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {user.skills.map(s => <span key={s} style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '3px 12px', borderRadius: 20, fontSize: 12 }}>{s}</span>)}
            </div>
          </div>
        )}
      </div>

      {analysis && (
        <div>
          {/* Readiness */}
          <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 42, fontWeight: 800, color: analysis.estimatedReadiness >= 70 ? 'var(--success)' : analysis.estimatedReadiness >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
                {analysis.estimatedReadiness}%
              </div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>Role Readiness</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Your readiness for <em>{targetRole}</em></div>
              <div className="score-bar">
                <div className="score-bar-fill" style={{ width: `${analysis.estimatedReadiness}%`, background: analysis.estimatedReadiness >= 70 ? 'var(--success)' : analysis.estimatedReadiness >= 50 ? 'var(--warning)' : 'var(--danger)' }} />
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
            {/* Missing Skills */}
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--danger)' }}>
                <FiAlertTriangle /> Missing Skills
              </div>
              {analysis.missingSkills?.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {analysis.missingSkills.map((s, i) => (
                    <span key={i} style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 12px', borderRadius: 20, fontSize: 13 }}>{s}</span>
                  ))}
                </div>
              ) : <p style={{ fontSize: 13, color: 'var(--text3)' }}>No critical missing skills!</p>}
            </div>

            {/* Weak Areas */}
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--warning)' }}>
                <FiTrendingUp /> Weak Areas
              </div>
              {analysis.weakAreas?.map((w, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 14 }}>
                  <span style={{ color: 'var(--warning)' }}>⚠</span><span>{w}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Learning Path */}
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              <FiBook /> Personalised Learning Path
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {analysis.learningPath?.map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '10px 14px', background: 'var(--bg3)', borderRadius: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: item.priority === 'high' ? '#fee2e2' : item.priority === 'medium' ? '#fef3c7' : '#dcfce7', color: item.priority === 'high' ? '#991b1b' : item.priority === 'medium' ? '#92400e' : '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12, flexShrink: 0 }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.skill}</div>
                    <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>{item.resource}</div>
                  </div>
                  <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 500, background: item.priority === 'high' ? '#fee2e2' : item.priority === 'medium' ? '#fef3c7' : '#dcfce7', color: item.priority === 'high' ? '#991b1b' : item.priority === 'medium' ? '#92400e' : '#166534' }}>
                    {item.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
