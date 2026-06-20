// InterviewHistory.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { interviewAPI } from '../services/api';
import { FiEye, FiClock, FiAward } from 'react-icons/fi';

export function InterviewHistory() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    interviewAPI.getAll().then(r => setInterviews(r.data.interviews)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Interview History</h1>
        <p>Review all your past interview sessions and performance reports</p>
      </div>
      {interviews.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
          <p style={{ color: 'var(--text2)' }}>No interviews yet. Start your first mock interview!</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/mock-interview')}>Start Interview</button>
        </div>
      ) : (
        <div>
          {interviews.map(iv => (
            <div key={iv._id} className="card" style={{ marginBottom: '.75rem', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{iv.jobRole}</div>
                <div style={{ display: 'flex', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                  <span className={`badge badge-${iv.difficulty}`}>{iv.difficulty}</span>
                  <span className={`badge badge-${iv.interviewType}`}>{iv.interviewType}</span>
                  <span style={{ fontSize: 12, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 4 }}><FiClock size={12} />{new Date(iv.createdAt).toLocaleDateString()}</span>
                  {iv.duration > 0 && <span style={{ fontSize: 12, color: 'var(--text3)' }}>{iv.duration} min</span>}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {iv.status === 'completed' && (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 700, color: iv.overallScore >= 75 ? 'var(--success)' : iv.overallScore >= 50 ? 'var(--warning)' : 'var(--danger)' }}>{iv.overallScore}%</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>Score</div>
                  </div>
                )}
                {iv.status === 'completed' ? (
                  <button className="btn btn-secondary" onClick={() => navigate(`/report/${iv._id}`)} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                    <FiEye /> Report
                  </button>
                ) : (
                  <span style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 500 }}>In progress</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default InterviewHistory;
