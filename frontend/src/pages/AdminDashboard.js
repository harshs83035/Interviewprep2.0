import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { FiUsers, FiActivity, FiStar, FiTrash2 } from 'react-icons/fi';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getAdmin().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}><div className="spinner" /></div>;

  const { stats, recentUsers } = data || {};

  return (
    <div>
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>System analytics and user management</p>
      </div>

      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Users', value: stats?.totalUsers || 0, icon: <FiUsers />, color: '#6366f1' },
          { label: 'Total Interviews', value: stats?.totalInterviews || 0, icon: <FiActivity />, color: '#10b981' },
          { label: 'Platform Avg Score', value: stats?.avgScore ? `${stats.avgScore}%` : '—', icon: <FiStar />, color: '#f59e0b' },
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

      <div className="card">
        <div style={{ fontWeight: 600, marginBottom: '1rem', fontSize: 15 }}>Recent Users</div>
        {recentUsers?.length === 0 ? (
          <p style={{ color: 'var(--text3)', fontSize: 14 }}>No users yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Name', 'Email', 'Target Role', 'Joined'].map(h => (
                  <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontSize: 12, color: 'var(--text3)', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentUsers?.map(u => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px', fontWeight: 500 }}>{u.name}</td>
                  <td style={{ padding: '10px', color: 'var(--text2)' }}>{u.email}</td>
                  <td style={{ padding: '10px' }}>{u.targetJobRole || '—'}</td>
                  <td style={{ padding: '10px', color: 'var(--text3)', fontSize: 12 }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
