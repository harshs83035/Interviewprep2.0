import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { interviewAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FiSend, FiPlay, FiStopCircle } from 'react-icons/fi';

const ROLES = ['Software Engineer', 'MERN Developer', 'Data Analyst', 'Python Developer', 'Java Developer', 'ML Engineer', 'Product Manager', 'Full Stack Developer'];

export default function MockInterview() {
  const [step, setStep] = useState('setup');
  const [config, setConfig] = useState({ jobRole: '', skills: [], interviewType: 'mixed', difficulty: 'intermediate' });
  const [interview, setInterview] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [done, setDone] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const startInterview = async () => {
    if (!config.jobRole) return toast.error('Please select a job role');
    setLoading(true);
    try {
      const { data } = await interviewAPI.start(config);
      setInterview(data.interview);
      setStartTime(Date.now());
      const first = data.interview.questions[0];
      setMessages([
        { role: 'ai', text: `Hello! I'm your AI interviewer for the ${data.interview.jobRole} role. We'll go through ${data.interview.questions.length} questions. Take your time and answer clearly.\n\n**Question 1:** ${first.question}` },
      ]);
      setStep('interview');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start interview');
    } finally { setLoading(false); }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading || done) return;
    const answer = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', text: answer }]);
    setLoading(true);
    try {
      const { data } = await interviewAPI.answer({ interviewId: interview._id, questionIndex, answer });
      const score = data.evaluation.score;
      const next = data.nextQuestionIndex;
      let aiText = `**Score: ${score}/100** — ${data.evaluation.feedback}`;
      if (next !== null && next < interview.questions.length) {
        aiText += `\n\n**Question ${next + 1}:** ${interview.questions[next].question}`;
        setQuestionIndex(next);
      } else {
        aiText += '\n\n✅ **Interview complete!** Let me generate your performance report...';
        setDone(true);
        setTimeout(() => completeInterview(), 1000);
      }
      setMessages(m => [...m, { role: 'ai', text: aiText }]);
    } catch (err) {
      toast.error('Failed to evaluate answer');
    } finally { setLoading(false); }
  };

  const completeInterview = async () => {
    try {
      const duration = Math.round((Date.now() - startTime) / 60000);
      await interviewAPI.complete({ interviewId: interview._id, duration });
      setTimeout(() => navigate(`/report/${interview._id}`), 1500);
    } catch (err) {
      toast.error('Failed to complete interview');
    }
  };

  const formatText = (text) => {
    return text.split('\n').map((line, i) => {
      line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return <p key={i} dangerouslySetInnerHTML={{ __html: line }} style={{ margin: '3px 0', lineHeight: 1.6 }} />;
    });
  };

  if (step === 'setup') return (
    <div>
      <div className="page-header">
        <h1>Mock Interview</h1>
        <p>Configure your AI-powered mock interview session</p>
      </div>
      <div style={{ maxWidth: 560 }}>
        <div className="card">
          <div className="form-group">
            <label>Target Job Role *</label>
            <select value={config.jobRole} onChange={e => setConfig({ ...config, jobRole: e.target.value })}>
              <option value="">Select role...</option>
              {ROLES.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Interview Type</label>
            <select value={config.interviewType} onChange={e => setConfig({ ...config, interviewType: e.target.value })}>
              <option value="mixed">Mixed (Technical + HR)</option>
              <option value="technical">Technical Only</option>
              <option value="hr">HR Only</option>
            </select>
          </div>
          <div className="form-group">
            <label>Difficulty Level</label>
            <select value={config.difficulty} onChange={e => setConfig({ ...config, difficulty: e.target.value })}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div className="form-group">
            <label>Key Skills (optional)</label>
            <input type="text" placeholder="e.g. React, Node.js, MongoDB" value={config.skills.join(', ')}
              onChange={e => setConfig({ ...config, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
          </div>
          <button onClick={startInterview} disabled={loading} className="btn btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {loading ? <div className="spinner" style={{ width: 18, height: 18 }} /> : <FiPlay />} Start Interview
          </button>
        </div>
        <div className="card" style={{ marginTop: '1rem', background: 'var(--primary-light)', border: '1px solid var(--primary)' }}>
          <div style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: 6 }}>How it works</div>
          <ul style={{ fontSize: 13, color: 'var(--text2)', paddingLeft: '1.2rem', lineHeight: 2 }}>
            <li>AI asks 7 interview questions one by one</li>
            <li>Type your answer and submit</li>
            <li>Get instant score + feedback per answer</li>
            <li>Detailed performance report at the end</li>
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600 }}>Mock Interview — {interview?.jobRole}</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)' }}>Question {Math.min(questionIndex + 1, interview?.questions?.length)} of {interview?.questions?.length}</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className={`badge badge-${interview?.difficulty}`}>{interview?.difficulty}</span>
          <span className={`badge badge-${interview?.interviewType}`}>{interview?.interviewType}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="score-bar" style={{ marginBottom: '1rem' }}>
        <div className="score-bar-fill" style={{ width: `${((questionIndex) / (interview?.questions?.length || 7)) * 100}%`, background: 'var(--primary)' }} />
      </div>

      {/* Chat */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', height: '50vh', overflowY: 'auto', padding: '1rem', marginBottom: '.75rem' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, marginBottom: '.85rem', flexDirection: m.role === 'user' ? 'row-reverse' : 'row' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: m.role === 'ai' ? 'var(--primary-light)' : '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14, color: m.role === 'ai' ? 'var(--primary)' : 'var(--success)', fontWeight: 700 }}>
              {m.role === 'ai' ? 'AI' : 'U'}
            </div>
            <div style={{ maxWidth: '80%', background: m.role === 'ai' ? 'var(--bg3)' : 'var(--primary)', color: m.role === 'ai' ? 'var(--text)' : '#fff', padding: '.65rem 1rem', borderRadius: m.role === 'ai' ? '0 10px 10px 10px' : '10px 0 10px 10px', fontSize: 14 }}>
              {formatText(m.text)}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: 'var(--text3)', fontSize: 13 }}>
            <div className="spinner" style={{ width: 16, height: 16 }} /> Evaluating your answer...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder={done ? 'Interview complete. Generating report...' : 'Type your answer here...'}
          disabled={loading || done}
          style={{ flex: 1, padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg)', color: 'var(--text)', fontSize: 14 }} />
        <button onClick={sendMessage} disabled={loading || done || !input.trim()} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <FiSend /> Send
        </button>
      </div>
    </div>
  );
}
