import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiAward, FiActivity, FiStar, FiZap } from 'react-icons/fi';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    dashboardAPI.get().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>;

  const { stats, progressData, skillAvg, recentInterviews } = data || {};

  const radarData = skillAvg ? [
    { subject: 'Technical', value: skillAvg.technicalAccuracy },
    { subject: 'Communication', value: skillAvg.communication },
    { subject: 'Completeness', value: skillAvg.completeness },
    { subject: 'Problem Solving', value: skillAvg.problemSolving },
    { subject: 'Confidence', value: skillAvg.confidence },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h1>Welcome back, {user?.name} 👋</h1>
        <p>Track your interview preparation progress</p>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Interviews Taken', value: stats?.totalInterviews || 0, icon: <FiActivity />, color: '#6366f1' },
          { label: 'Average Score', value: stats?.avgScore ? `${stats.avgScore}%` : '—', icon: <FiStar />, color: '#f59e0b' },
          { label: 'Best Score', value: stats?.bestScore ? `${stats.bestScore}%` : '—', icon: <FiAward />, color: '#10b981' },
          { label: 'Day Streak', value: stats?.streak || 0, icon: <FiZap />, color: '#ef4444' },
        ].map(s => (
          <div key={s.label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: s.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.color, fontSize: 20 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text3)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Progress Chart */}
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '1rem', fontSize: 15 }}>Score Progress</div>
          {progressData?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={progressData}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 14 }}>
              Complete interviews to see progress
            </div>
          )}
        </div>

        {/* Radar Chart */}
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '1rem', fontSize: 15 }}>Skill Breakdown</div>
          {radarData.some(d => d.value > 0) ? (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <Radar name="Score" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 14 }}>
              Complete interviews to see skill breakdown
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/mock-interview')} className="card" style={{ border: '2px dashed var(--primary)', background: 'var(--primary-light)', textAlign: 'left', cursor: 'pointer', color: 'var(--primary)' }}>
          <div style={{ fontSize: 20, marginBottom: 6 }}>🎯</div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Start Mock Interview</div>
          <div style={{ fontSize: 13, opacity: .7 }}>Practice with AI interviewer</div>
        </button>
        <button onClick={() => navigate('/questions')} className="card" style={{ border: '2px dashed var(--success)', background: '#f0fdf4', textAlign: 'left', cursor: 'pointer', color: 'var(--success)' }}>
          <div style={{ fontSize: 20, marginBottom: 6 }}>✨</div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Generate Questions</div>
          <div style={{ fontSize: 13, opacity: .7 }}>Role-specific question sets</div>
        </button>
      </div>

      {/* Recent Interviews */}
      {recentInterviews?.length > 0 && (
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '1rem', fontSize: 15 }}>Recent Interviews</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentInterviews.map(iv => (
              <div key={iv._id} onClick={() => navigate(`/report/${iv._id}`)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: 14 }}>{iv.jobRole}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>{new Date(iv.completedAt).toLocaleDateString()}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: iv.overallScore >= 75 ? 'var(--success)' : iv.overallScore >= 50 ? 'var(--warning)' : 'var(--danger)' }}>{iv.overallScore}%</div>
                  <span className={`badge badge-${iv.difficulty}`}>{iv.difficulty}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
