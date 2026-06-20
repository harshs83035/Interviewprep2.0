import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';
import { reportAPI } from '../services/api';
import { FiCheckCircle, FiAlertCircle, FiTrendingUp, FiArrowLeft, FiDownload } from 'react-icons/fi';

export default function PerformanceReport() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportAPI.getByInterview(interviewId).then(r => setData(r.data.report)).catch(console.error).finally(() => setLoading(false));
  }, [interviewId]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>;
  if (!data) return <div className="card" style={{ textAlign: 'center', padding: '3rem' }}><p>Report not found</p></div>;

  const { overallScore, skillScores, strengths, weaknesses, improvements, missingSkills, recommendations, summary } = data;

  const radarData = skillScores ? [
    { subject: 'Technical', value: skillScores.technicalAccuracy },
    { subject: 'Communication', value: skillScores.communication },
    { subject: 'Completeness', value: skillScores.completeness },
    { subject: 'Problem Solving', value: skillScores.problemSolving },
    { subject: 'Confidence', value: skillScores.confidence },
  ] : [];

  const scoreColor = overallScore >= 75 ? 'var(--success)' : overallScore >= 50 ? 'var(--warning)' : 'var(--danger)';
  const scoreLabel = overallScore >= 75 ? 'Excellent' : overallScore >= 50 ? 'Good' : 'Needs Work';

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/history')} className="btn btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><FiArrowLeft /> Back</button>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600 }}>Performance Report</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)' }}>{data.interviewId?.jobRole} — {data.interviewId?.interviewType}</p>
        </div>
      </div>

      {/* Overall Score */}
      <div className="card" style={{ textAlign: 'center', marginBottom: '1.5rem', padding: '2rem' }}>
        <div style={{ fontSize: 64, fontWeight: 800, color: scoreColor, lineHeight: 1 }}>{overallScore}</div>
        <div style={{ fontSize: 15, color: scoreColor, fontWeight: 600, marginBottom: 8 }}>{scoreLabel}</div>
        <div style={{ fontSize: 14, color: 'var(--text2)', maxWidth: 500, margin: '0 auto' }}>{summary}</div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Radar */}
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Skill Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid /><PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
              <Radar dataKey="value" stroke={scoreColor} fill={scoreColor} fillOpacity={0.2} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Skill Scores */}
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '1rem' }}>Category Scores</div>
          {radarData.map(d => (
            <div key={d.subject} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: 'var(--text2)' }}>{d.subject}</span>
                <span style={{ fontWeight: 600 }}>{d.value}%</span>
              </div>
              <div className="score-bar">
                <div className="score-bar-fill" style={{ width: `${d.value}%`, background: d.value >= 75 ? 'var(--success)' : d.value >= 50 ? 'var(--warning)' : 'var(--danger)' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--success)' }}><FiCheckCircle /> Strengths</div>
          {strengths?.map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8, fontSize: 14 }}>
              <span style={{ color: 'var(--success)', marginTop: 2 }}>✓</span><span>{s}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--danger)' }}><FiAlertCircle /> Areas to Improve</div>
          {weaknesses?.map((w, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8, fontSize: 14 }}>
              <span style={{ color: 'var(--danger)', marginTop: 2 }}>!</span><span>{w}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--primary)' }}><FiTrendingUp /> Recommendations</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
          {recommendations?.map((r, i) => (
            <div key={i} style={{ background: 'var(--primary-light)', border: '1px solid var(--primary)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--primary-dark)' }}>{r}</div>
          ))}
        </div>
      </div>

      {missingSkills?.length > 0 && (
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: '.75rem' }}>Missing Skills to Develop</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {missingSkills.map((s, i) => <span key={i} style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 12px', borderRadius: 20, fontSize: 13 }}>{s}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
