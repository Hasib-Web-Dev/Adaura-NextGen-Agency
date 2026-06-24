import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { Search, Shield, UserX, Edit, Trash2 } from 'lucide-react';

function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Edit User State
  const [editUser, setEditUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editWarehouse, setEditWarehouse] = useState('');
  const [divisions, setDivisions] = useState([]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      let query = `?`;
      if (search) query += `search=${search}&`;
      if (roleFilter) query += `role=${roleFilter}&`;
      
      const res = await axios.get(`${API_URL}/users${query}`);
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Failed to load users list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [search, roleFilter]);

  // Load Divisions for Edit Modal
  useEffect(() => {
    const fetchDivisions = async () => {
      try {
        const res = await axios.get(`${API_URL}/divisions`);
        setDivisions(res.data);
      } catch (err) {
        console.error('Failed to load divisions:', err);
      }
    };
    fetchDivisions();
  }, []);

  // Update role handler
  const handleRoleChange = async (email, newRole) => {
    if (email === currentUser.email) {
      Swal.fire('Warning', 'You cannot change your own admin role!', 'warning');
      return;
    }

    Swal.fire({
      title: 'Confirm Role Change',
      text: `Do you want to change the role of ${email} to ${newRole}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: `Yes, Make ${newRole}`,
      cancelButtonText: 'Cancel',
      background: '#10141e',
      color: '#f3f4f6',
      confirmButtonColor: '#ff4d6d',
      cancelButtonColor: 'rgba(255,255,255,0.08)'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.patch(`${API_URL}/users/${email}/role`, { role: newRole });
          Swal.fire('Updated', `User role updated successfully.`, 'success');
          loadUsers();
        } catch (err) {
          Swal.fire('Failed', err.response?.data?.error || 'Role change failed', 'error');
        }
      }
    });
  };

  // Open Edit User Modal
  const handleOpenEdit = (u) => {
    setEditUser(u);
    setEditName(u.name || '');
    setEditContact(u.contact || '');
    setEditWarehouse(u.warehouse || '');
  };

  // Save Edit Profile Details
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/users/${editUser.email}`, {
        name: editName,
        contact: editContact,
        warehouse: editWarehouse
      });
      
      Swal.fire({
        title: 'Saved!',
        text: 'User profile updated successfully.',
        icon: 'success',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });
      
      setEditUser(null);
      loadUsers();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.error || 'Update failed', 'error');
    }
  };

  // Delete User Handler
  const handleDeleteUser = async (email) => {
    if (email === currentUser.email) {
      Swal.fire('Warning', 'You cannot delete your own admin account!', 'warning');
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to permanently delete user ${email}? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      background: '#10141e',
      color: '#f3f4f6',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: 'rgba(255,255,255,0.08)'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${API_URL}/users/${email}`);
          Swal.fire({
            title: 'Deleted!',
            text: 'User account has been deleted.',
            icon: 'success',
            background: '#10141e',
            color: '#f3f4f6',
            confirmButtonColor: '#ff4d6d'
          });
          loadUsers();
        } catch (err) {
          Swal.fire('Error', err.response?.data?.error || 'Failed to delete user', 'error');
        }
      }
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Manage Users</h1>
          <p>Configure user authorization levels, adjust permissions, and promote admins.</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '24px' }}>
        
        {/* Filters Panel */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            
            {/* Search */}
            <div style={{ position: 'relative', width: '280px' }}>
              <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }}><Search size={16} /></span>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '36px', fontSize: '0.875rem', padding: '8px 12px 8px 36px' }}
              />
            </div>

            {/* Role select */}
            <select 
              className="form-control"
              value={roleFilter} 
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ width: '160px', padding: '8px 12px', fontSize: '0.875rem' }}
            >
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="rider">Rider</option>
              <option value="admin">Admin</option>
            </select>

          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Matching Users: <strong>{users.length}</strong>
          </div>
        </div>

        {/* User list Table */}
        {loading ? (
          <div style={{ color: 'var(--primary)', textAlign: 'center', padding: '40px' }}>Fetching list...</div>
        ) : users.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>No users found matching query.</div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Profile</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Total Paid</th>
                  <th>Role</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id || u.email}>
                    <td>
                      <img 
                        src={u.photoURL || 'https://i.ibb.co.com/logo.png'} 
                        alt={u.name} 
                        style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} 
                      />
                    </td>
                    <td style={{ fontWeight: 600, color: '#fff' }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td style={{ fontWeight: 600, color: 'var(--success)' }}>
                      {u.role === 'user' ? `৳${u.totalPaid || 0}` : '—'}
                    </td>
                    <td>
                      <span className={`badge badge-${u.role === 'admin' ? 'unpaid' : u.role === 'rider' ? 'ready-to-pickup' : 'paid'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px', alignItems: 'center' }}>
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.email, e.target.value)}
                          className="form-control"
                          style={{ 
                            width: '100px', 
                            padding: '6px 10px', 
                            fontSize: '0.75rem',
                            height: 'auto',
                            borderColor: 'var(--border-glass)',
                            borderRadius: '6px',
                            background: 'rgba(255,255,255,0.05)',
                            color: '#fff',
                            cursor: 'pointer'
                          }}
                          disabled={u.email === currentUser.email}
                        >
                          <option value="user">User</option>
                          <option value="rider">Rider</option>
                          <option value="admin">Admin</option>
                        </select>

                        <button 
                          onClick={() => handleOpenEdit(u)} 
                          className="btn btn-secondary" 
                          style={{ padding: '6px', fontSize: '0.75rem' }}
                          title="Edit User"
                        >
                          <Edit size={12} />
                        </button>

                        <button 
                          onClick={() => handleDeleteUser(u.email)} 
                          className="btn btn-danger" 
                          style={{ padding: '6px', fontSize: '0.75rem' }}
                          title="Delete User"
                          disabled={u.email === currentUser.email}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* EDIT USER DIALOG MODAL */}
      {editUser && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Edit User Profile</h2>
              <button onClick={() => setEditUser(null)} className="modal-close">&times;</button>
            </div>
            
            <form onSubmit={handleSaveEdit} style={{ textAlign: 'left' }}>
              <div className="form-group">
                <label>User Email</label>
                <input type="text" className="form-control" value={editUser.email} disabled />
              </div>

              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={editName} 
                  onChange={(e) => setEditName(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Contact Phone</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={editContact} 
                  onChange={(e) => setEditContact(e.target.value)} 
                />
              </div>

              <div className="form-group">
                <label>Active Hub (Region)</label>
                <select 
                  className="form-control" 
                  value={editWarehouse} 
                  onChange={(e) => setEditWarehouse(e.target.value)}
                >
                  <option value="">-- No active region hub --</option>
                  {divisions.map((d, idx) => (
                    <option key={idx} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" onClick={() => setEditUser(null)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default AdminUsers;
