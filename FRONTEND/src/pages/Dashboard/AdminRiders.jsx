import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { Search, UserCheck, UserMinus, ShieldAlert } from 'lucide-react';

function AdminRiders() {
  const { user } = useAuth();
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadRiders = async () => {
    setLoading(true);
    try {
      // Fetch all riders (or users that are riders / pending approval)
      const res = await axios.get(`${API_URL}/users`);
      // Filter users who are either riders, or are pending/rejected riders
      const filtered = res.data.filter(u => 
        u.role === 'rider' || 
        u.status === 'pending' || 
        u.status === 'rejected'
      );
      
      if (search) {
        setRiders(filtered.filter(r => 
          r.email.toLowerCase().includes(search.toLowerCase()) || 
          (r.name && r.name.toLowerCase().includes(search.toLowerCase()))
        ));
      } else {
        setRiders(filtered);
      }
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Failed to fetch riders list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRiders();
  }, [search]);

  // Handle status update
  const handleStatusChange = async (email, newStatus) => {
    const actionText = newStatus === 'approved' ? 'Approve' : 'Reject & Demote';
    
    Swal.fire({
      title: 'Confirm Rider Change',
      text: `Do you want to ${actionText} the rider account for ${email}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: `Yes, ${newStatus === 'approved' ? 'Approve' : 'Demote'}`,
      cancelButtonText: 'Cancel',
      background: '#10141e',
      color: '#f3f4f6',
      confirmButtonColor: newStatus === 'approved' ? '#10b981' : '#ef4444',
      cancelButtonColor: 'rgba(255,255,255,0.08)'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.patch(`${API_URL}/users/${email}/status`, { status: newStatus });
          Swal.fire('Updated', `Rider status updated successfully.`, 'success');
          loadRiders();
        } catch (err) {
          Swal.fire('Error', err.response?.data?.error || 'Update failed', 'error');
        }
      }
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Manage Riders</h1>
          <p>Approve new rider requests, monitor rider earnings, or demote riders.</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '24px' }}>
        
        {/* Filters */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ position: 'relative', width: '300px' }}>
            <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }}><Search size={16} /></span>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search riders by email or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '36px', fontSize: '0.875rem', padding: '8px 12px 8px 36px' }}
            />
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Riders Found: <strong>{riders.length}</strong>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ color: 'var(--primary)', textAlign: 'center', padding: '40px' }}>Fetching riders list...</div>
        ) : riders.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>No riders found.</div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Profile</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Region Hub</th>
                  <th>Earnings</th>
                  <th>Completed Runs</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {riders.map((r) => (
                  <tr key={r._id || r.email}>
                    <td>
                      <img 
                        src={r.photoURL || 'https://i.ibb.co.com/logo.png'} 
                        alt={r.name} 
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} 
                      />
                    </td>
                    <td style={{ fontWeight: 600, color: '#fff' }}>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{r.warehouse || 'General Dhaka'}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>৳{r.earnings || 0}</td>
                    <td style={{ color: '#fff', fontWeight: 600 }}>{r.completedDeliveries || 0}</td>
                    <td>
                      <span className={`badge badge-${r.status === 'approved' ? 'ready-for-delivery' : r.status === 'pending' ? 'ready-to-pickup' : 'unpaid'}`}>
                        {r.status || 'pending'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {r.status !== 'approved' ? (
                        <button 
                          onClick={() => handleStatusChange(r.email, 'approved')} 
                          className="btn btn-success" 
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        >
                          <UserCheck size={12} /> Approve Rider
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleStatusChange(r.email, 'rejected')} 
                          className="btn btn-danger" 
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        >
                          <UserMinus size={12} /> Demote / Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminRiders;
