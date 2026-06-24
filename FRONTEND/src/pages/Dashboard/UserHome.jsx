import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth, API_URL } from '../../context/AuthContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { 
  PlusCircle, Package, CheckCircle, Clock, 
  CreditCard, Truck, User, Mail, Phone, Calendar 
} from 'lucide-react';
import { Link } from 'react-router-dom';

function UserHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const res = await axios.get(`${API_URL}/stats/user/${user.email}`);
        setStats(res.data.stats);
      } catch (err) {
        console.error('Error fetching user stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchUserStats();
  }, [user]);

  if (loading) {
    return <div style={{ color: 'var(--primary)', textAlign: 'center', marginTop: '50px' }}>Loading Stats...</div>;
  }

  // Prep Recharts Pie Chart Data
  const chartData = [
    { name: 'Unpaid', value: stats?.unpaid || 0, color: '#ef4444' },
    { name: 'Paid', value: stats?.paid || 0, color: '#3b82f6' },
    { name: 'Ready Pickup', value: stats?.readyToPickup || 0, color: '#f59e0b' },
    { name: 'In Transit', value: stats?.inTransit || 0, color: '#8b5cf6' },
    { name: 'At Warehouse', value: stats?.reachedWarehouse || 0, color: '#06b6d4' },
    { name: 'Shipped', value: stats?.shipped || 0, color: '#ec4899' },
    { name: 'Ready Delivery', value: stats?.readyForDelivery || 0, color: '#10b981' },
    { name: 'Delivered', value: stats?.delivered || 0, color: '#34d399' }
  ].filter(item => item.value > 0);

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Welcome back, {user.name}!</h1>
          <p>Here is an overview of your parcel delivery requests.</p>
        </div>
        <Link to="/dashboard/add-parcel" className="btn btn-primary">
          <PlusCircle size={18} /> Book New Parcel
        </Link>
      </div>

      {/* Stats Counter Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}><CreditCard /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.unpaid || 0}</div>
            <div className="stat-label">Unpaid</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><Clock /></div>
          <div className="stat-info">
            <div className="stat-value">{(stats?.paid || 0) + (stats?.readyToPickup || 0)}</div>
            <div className="stat-label">Pending Pickup</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}><Truck /></div>
          <div className="stat-info">
            <div className="stat-value">{(stats?.inTransit || 0) + (stats?.reachedWarehouse || 0) + (stats?.shipped || 0) + (stats?.readyForDelivery || 0)}</div>
            <div className="stat-label">In Transit / Active</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><CheckCircle /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.delivered || 0}</div>
            <div className="stat-label">Delivered</div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Profile Card & Pie Chart */}
      <div className="grid-2">
        {/* Left Side Profile Card */}
        <div className="glass-card" style={{ textAlign: 'left' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User size={18} style={{ color: 'var(--primary)' }} /> Profile Card
          </h2>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <img 
              src={user.photoURL || 'https://i.ibb.co.com/logo.png'} 
              alt={user.name} 
              style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }} 
            />
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{user.name}</h3>
              <span className="badge badge-paid" style={{ fontSize: '0.7rem' }}>Customer Profile</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Mail size={16} style={{ color: 'var(--text-muted)' }} />
              <span style={{ color: 'var(--text-muted)' }}>Email:</span>
              <span style={{ color: '#fff', fontWeight: 500 }}>{user.email}</span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Phone size={16} style={{ color: 'var(--text-muted)' }} />
              <span style={{ color: 'var(--text-muted)' }}>Contact:</span>
              <span style={{ color: '#fff', fontWeight: 500 }}>{user.contact || 'Not Provided'}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={16} style={{ color: 'var(--text-muted)' }} />
              <span style={{ color: 'var(--text-muted)' }}>Region/Division:</span>
              <span style={{ color: '#fff', fontWeight: 500 }}>{user.warehouse || 'Not Selected'}</span>
            </div>
          </div>
          
          <div style={{ marginTop: '24px' }}>
            <Link to="/dashboard/settings" className="btn btn-secondary w-full" style={{ fontSize: '0.85rem', padding: '10px' }}>
              Edit Profile Info
            </Link>
          </div>
        </div>

        {/* Right Side Pie Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '350px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '20px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package size={18} style={{ color: 'var(--primary)' }} /> Delivery Status Ratios
          </h2>

          {chartData.length === 0 ? (
            <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              No parcels booked yet. Create a parcel request to see analytics.
            </div>
          ) : (
            <div style={{ flexGrow: 1, position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-surface)', borderColor: 'var(--border-glass)', borderRadius: '8px', color: '#fff' }}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconSize={8}
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserHome;
