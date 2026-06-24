import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  Users, Truck, Package, DollarSign, 
  TrendingUp, Bell, ArrowUpRight 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

function AdminHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await axios.get(`${API_URL}/stats/admin`);
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        if (!silent) setLoading(false);
      }
    };
    fetchAdminStats(false);
    const interval = setInterval(() => {
      fetchAdminStats(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [user]);

  if (loading) {
    return <div style={{ color: 'var(--primary)', textAlign: 'center', marginTop: '50px' }}>Loading Admin Console...</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Admin Control Panel</h1>
          <p>Real-time oversight of system activities, logistics hubs, and system earnings.</p>
        </div>
      </div>

      {/* Stats Counter Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Users /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.customersCount || 0}</div>
            <div className="stat-label">Total Customers</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><Truck /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.ridersCount || 0}</div>
            <div className="stat-label">Active Riders</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><Package /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.deliveredCount || 0}</div>
            <div className="stat-label">Parcels Delivered</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255, 77, 109, 0.1)', color: 'var(--primary)' }}><DollarSign /></div>
          <div className="stat-info">
            <div className="stat-value">৳{stats?.totalEarnings || 0}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>
      </div>

      {/* Charts & Notifications Feed Grid */}
      <div className="grid-2">
        {/* Recharts Bar Graph */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '24px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Volume by Service Center Hub
          </h2>
          
          {stats?.chartData && stats.chartData.length > 0 ? (
            <div style={{ flexGrow: 1 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" style={{ fontSize: '11px' }} />
                  <YAxis stroke="var(--text-muted)" style={{ fontSize: '11px' }} />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-surface)', borderColor: 'var(--border-glass)', borderRadius: '8px', color: '#fff' }}
                  />
                  <Bar dataKey="parcels" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No data available for centers.
            </div>
          )}
        </div>

        {/* Recent Payment Notifications List */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '400px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={18} style={{ color: 'var(--primary)' }} /> Recent Payments Feed
          </h2>

          <div style={{ flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '8px' }}>
            {stats?.recentPayments && stats.recentPayments.length > 0 ? (
              stats.recentPayments.map((pay, idx) => (
                <div 
                  key={idx} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    padding: '12px 16px', 
                    background: 'rgba(255,255,255,0.02)', 
                    border: '1px solid var(--border-glass)', 
                    borderRadius: '10px' 
                  }}
                >
                  <div style={{ textAlign: 'left' }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>{pay.user_email}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      TxID: {pay.transaction_id}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '2px' }}>
                      +৳{pay.amount} <ArrowUpRight size={14} />
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {new Date(pay.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No recent payment notifications found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminHome;
