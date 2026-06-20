import React, { useState } from 'react';
import { questionAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiRefreshCw } from 'react-icons/fi';

const ROLES = ['Software Engineer', 'MERN Developer', 'Data Analyst', 'Python Developer', 'Java Developer', 'ML Engineer', 'Full Stack Developer', 'Product Manager'];

export default function GenerateQuestions() {
  const [form, setForm] = useState({ jobRole: '', skill: '', difficulty: 'intermediate', category: 'all', count: 10 });
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!form.jobRole) return toast.error('Select a job role');
    setLoading(true);
    try {
      const { data } = await questionAPI.generate(form);
      setQuestions(data.questions);
      toast.success(`${data.count} questions generated!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Generate Interview Questions</h1>
        <p>AI-powered question generation tailored to your role and skill level</p>
      </div>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Job Role *</label>
            <select value={form.jobRole} onChange={e => setForm({...form, jobRole: e.target.value})}>
              <option value="">Select role...</option>
              {ROLES.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Skill / Topic</label>
            <input value={form.skill} onChange={e => setForm({...form, skill: e.target.value})} placeholder="e.g. React Hooks" />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Difficulty</label>
            <select value={form.difficulty} onChange={e => setForm({...form, difficulty: e.target.value})}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Category</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
              <option value="all">All</option>
              <option value="technical">Technical</option>
              <option value="behavioral">Behavioral</option>
              <option value="hr">HR</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Count</label>
            <select value={form.count} onChange={e => setForm({...form, count: parseInt(e.target.value)})}>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
            </select>
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn btn-primary" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
          {loading ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Generating with AI...</> : <><FiRefreshCw /> Generate Questions</>}
        </button>
      </div>

      {questions.length > 0 && (
        <div>
          <div style={{ fontWeight: 600, marginBottom: '1rem', fontSize: 15 }}>{questions.length} Questions Generated</div>
          {questions.map((q, i) => (
            <div key={q._id || i} className="card" style={{ marginBottom: '.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '.5rem' }}>
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>Q{i + 1}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className={`badge badge-${q.category}`}>{q.category}</span>
                  <span className={`badge badge-${q.difficulty}`}>{q.difficulty}</span>
                </div>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: q.sampleAnswer ? '.75rem' : 0 }}>{q.question}</p>
              {q.sampleAnswer && (
                <details style={{ marginTop: 6 }}>
                  <summary style={{ fontSize: 12, color: 'var(--primary)', cursor: 'pointer', fontWeight: 500 }}>View sample answer hint</summary>
                  <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 6, lineHeight: 1.6, padding: '8px', background: 'var(--bg3)', borderRadius: 6 }}>{q.sampleAnswer}</p>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
