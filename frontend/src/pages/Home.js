import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '1rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800 }}>IP</div>
          InterviewPrep AI
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {user ? <Link to="/dashboard" className="btn btn-primary">Go to Dashboard</Link> : <>
            <Link to="/login" className="btn btn-secondary">Sign In</Link>
            <Link to="/register" className="btn btn-primary">Get Started Free</Link>
          </>}
        </div>
      </header>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 1rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, marginBottom: '1.5rem' }}>🎓 MCA Final Year Project</div>
        <h1 style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15, maxWidth: 700, marginBottom: '1.25rem' }}>Ace your next interview with <span style={{ color: 'var(--primary)' }}>AI-powered</span> preparation</h1>
        <p style={{ fontSize: 18, color: 'var(--text2)', maxWidth: 540, lineHeight: 1.7, marginBottom: '2rem' }}>Generate role-specific questions, practice with an AI interviewer, get instant feedback, and track your improvement — all in one place.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link to="/register" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 16 }}>Start Preparing Free →</Link>
          <Link to="/login" className="btn btn-outline" style={{ padding: '12px 28px', fontSize: 16 }}>Sign In</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', maxWidth: 900, marginTop: '4rem', width: '100%' }}>
          {[
            { icon: '✨', title: 'AI Question Generator', desc: 'Get tailored questions for any job role and skill level' },
            { icon: '🎯', title: 'Mock Interview Chat', desc: 'Practice with an AI interviewer that adapts to your answers' },
            { icon: '📊', title: 'Performance Scoring', desc: 'Get detailed scores and feedback after each session' },
            { icon: '🗺️', title: 'Skill Gap Analysis', desc: 'Identify what to learn next for your target role' },
          ].map(f => (
            <div key={f.title} className="card" style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>{f.icon}</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{f.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </main>
      <footer style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text3)', fontSize: 13, borderTop: '1px solid var(--border)' }}>
        Built with MERN Stack + Gemini AI — MCA Final Year Project
      </footer>
    </div>
  );
}
