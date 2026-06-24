import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { User, Phone, Image, MapPin, CheckCircle } from 'lucide-react';

function UserSettings() {
  const { user, updateProfile } = useAuth();
  
  // Local states
  const [name, setName] = useState(user?.name || '');
  const [photoURL, setPhotoURL] = useState(user?.photoURL || '');
  const [contact, setContact] = useState(user?.contact || '');
  const [warehouse, setWarehouse] = useState(user?.warehouse || '');
  
  const [divisions, setDivisions] = useState([]);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const loadDivisions = async () => {
      try {
        const res = await axios.get(`${API_URL}/divisions`);
        setDivisions(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    loadDivisions();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      await updateProfile(user.email, {
        name,
        photoURL,
        contact,
        warehouse
      });

      Swal.fire({
        title: 'Updated!',
        text: 'Your profile settings have been updated successfully.',
        icon: 'success',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });
    } catch (err) {
      Swal.fire('Failed', err.message || 'Failed to update profile', 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Account Settings</h1>
          <p>Manage your public profile description, change avatars, and set active logistics divisions.</p>
        </div>
      </div>

      <div className="glass-card" style={{ maxWidth: '650px', margin: '0 auto', textAlign: 'left' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <User size={18} style={{ color: 'var(--primary)' }} /> Edit Profile
        </h2>

        <form onSubmit={handleSave}>
          <div className="form-group" style={{ textAlign: 'center', marginBottom: '30px' }}>
            <img 
              src={photoURL || 'https://i.ibb.co.com/logo.png'} 
              alt="Avatar Preview" 
              style={{ width: '90px', height: '90px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)', marginBottom: '12px' }} 
            />
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Avatar Preview</p>
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '12px', color: 'var(--text-muted)' }}><User size={18} /></span>
              <input 
                type="text" 
                className="form-control" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                style={{ paddingLeft: '44px' }}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label>Avatar Photo URL</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '12px', color: 'var(--text-muted)' }}><Image size={18} /></span>
              <input 
                type="url" 
                className="form-control" 
                placeholder="https://example.com/avatar.jpg"
                value={photoURL} 
                onChange={(e) => setPhotoURL(e.target.value)} 
                style={{ paddingLeft: '44px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Contact Phone Number</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '12px', color: 'var(--text-muted)' }}><Phone size={18} /></span>
              <input 
                type="text" 
                className="form-control" 
                placeholder="01712345678"
                value={contact} 
                onChange={(e) => setContact(e.target.value)} 
                style={{ paddingLeft: '44px' }}
                required 
              />
            </div>
          </div>

          <div className="form-group">
            <label>Division / Region Hub</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '14px', top: '12px', color: 'var(--text-muted)' }}><MapPin size={18} /></span>
              <select 
                className="form-control" 
                value={warehouse} 
                onChange={(e) => setWarehouse(e.target.value)}
                style={{ paddingLeft: '44px' }}
                required
              >
                <option value="">-- Select Division --</option>
                {divisions.map((d, i) => <option key={i} value={d}>{d}</option>)}
              </select>
            </div>
          </div>

          {user.role === 'rider' && (
            <div style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '16px', borderRadius: '8px', marginBottom: '24px', fontSize: '0.85rem' }}>
              <h4 style={{ fontWeight: 600, color: 'var(--success)', marginBottom: '4px' }}>Rider Status Approved</h4>
              <p style={{ color: 'var(--text-muted)' }}>
                You are registered to operate in the <strong>{user.warehouse || 'Dhaka'}</strong> division. Your profile earnings: <strong>৳{user.earnings}</strong>.
              </p>
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full" style={{ padding: '14px' }} disabled={updating}>
            {updating ? 'Saving changes...' : 'Save Settings'} <CheckCircle size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default UserSettings;
