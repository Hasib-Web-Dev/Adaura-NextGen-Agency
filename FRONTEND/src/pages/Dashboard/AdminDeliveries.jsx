import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  Search, Eye, Settings, Truck, Navigation, 
  MapPin, ClipboardList, CheckCircle, Package
} from 'lucide-react';

const getStatusLabel = (status) => {
  const mapping = {
    'unpaid': 'Booking Created',
    'paid': 'Parcel Accepted',
    'ready-to-pickup': 'Rider Assigned',
    'in-transit': 'In Transit',
    'reached-service-center': 'Arrived at Warehouse',
    'shipped': 'Shipped',
    'ready-for-delivery': 'Out for Delivery',
    'delivered': 'Delivered',
    'task-completed': 'Delivered'
  };
  return mapping[status] || status.replace(/-/g, ' ');
};

const stepsList = [
  { label: 'Booking Created', status: 'unpaid' },
  { label: 'Parcel Accepted', status: 'paid' },
  { label: 'Rider Assigned', status: 'ready-to-pickup' },
  { label: 'Out for Delivery', status: 'ready-for-delivery' },
  { label: 'Delivered', status: 'delivered' }
];

const getStepIndex = (status) => {
  if (status === 'unpaid') return 0;
  if (status === 'paid') return 1;
  if (status === 'ready-to-pickup' || status === 'in-transit' || status === 'reached-service-center' || status === 'shipped') return 2;
  if (status === 'ready-for-delivery') return 3;
  if (status === 'delivered' || status === 'task-completed') return 4;
  return 0;
};

function AdminDeliveries() {
  const { user } = useAuth();
  
  const [parcels, setParcels] = useState([]);
  const [riders, setRiders] = useState([]);
  const [searchTracking, setSearchTracking] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal States
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [showManageModal, setShowManageModal] = useState(false);
  const [trackingLogs, setTrackingLogs] = useState([]);
  const [showLogsModal, setShowLogsModal] = useState(false);

  // Dropdown States
  const [assignRiderEmail, setAssignRiderEmail] = useState('');

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      let query = '';
      if (searchTracking) query = `?tracking_no=${searchTracking}`;
      const pRes = await axios.get(`${API_URL}/parcels${query}`);
      setParcels(pRes.data);

      const rRes = await axios.get(`${API_URL}/users?role=rider`);
      setRiders(rRes.data.filter(r => r.status === 'approved'));
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => {
      loadData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [searchTracking]);

  // Open Log Modal
  const handleOpenLogs = async (id) => {
    try {
      const res = await axios.get(`${API_URL}/parcels/${id}`);
      setSelectedParcel(res.data.parcel);
      setTrackingLogs(res.data.tracking.reverse());
      setShowLogsModal(true);
    } catch (err) {
      Swal.fire('Error', 'Failed to load tracking logs', 'error');
    }
  };

  // Open Manage Modal
  const handleOpenManage = (parcel) => {
    setSelectedParcel(parcel);
    setAssignRiderEmail('');
    setShowManageModal(true);
  };

  // Assign Rider API Call
  const handleAssignRider = async (type) => {
    if (!assignRiderEmail) {
      Swal.fire('Error', 'Please select a rider first', 'error');
      return;
    }
    const pid = selectedParcel._id || selectedParcel.id;

    try {
      await axios.patch(`${API_URL}/parcels/${pid}/assign`, {
        riderEmail: assignRiderEmail,
        type
      });
      Swal.fire('Assigned', `Rider successfully assigned for ${type}.`, 'success');
      setShowManageModal(false);
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.error || 'Failed to assign rider', 'error');
    }
  };

  // Update Status API Call
  const handleUpdateStatus = async (newStatus) => {
    const pid = selectedParcel._id || selectedParcel.id;
    try {
      await axios.patch(`${API_URL}/parcels/${pid}/status`, { status: newStatus });
      Swal.fire('Updated', `Parcel status updated to ${newStatus}.`, 'success');
      setShowManageModal(false);
      loadData();
    } catch (err) {
      Swal.fire('Error', err.response?.data?.error || 'Failed to update status', 'error');
    }
  };

  // Status stats
  const stats = {
    unpaid: parcels.filter(p => p.status === 'unpaid').length,
    paid: parcels.filter(p => p.status === 'paid').length,
    ready: parcels.filter(p => p.status === 'ready-to-pickup' || p.status === 'ready-for-delivery').length,
    transit: parcels.filter(p => p.status === 'in-transit' || p.status === 'reached-service-center' || p.status === 'shipped').length,
    delivered: parcels.filter(p => p.status === 'delivered' || p.status === 'task-completed').length,
    total: parcels.length
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Delivery Management</h1>
          <p>Supervise dispatch, route parcels, assign riders, and update warehouse statuses.</p>
        </div>
      </div>

      {/* Stats Counter badges */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}><ClipboardList /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.unpaid}</div>
            <div className="stat-label">Unpaid</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><CheckCircle /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.paid}</div>
            <div className="stat-label">Paid</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><Truck /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.ready}</div>
            <div className="stat-label">Assigned / Ready</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}><Navigation /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.transit}</div>
            <div className="stat-label">In Transit Hubs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(255, 77, 109, 0.1)', color: 'var(--primary)' }}><Package /></div>
          <div className="stat-info">
            <div className="stat-value">{stats.delivered}</div>
            <div className="stat-label">Delivered</div>
          </div>
        </div>
      </div>

      {/* Data Table Area */}
      <div className="glass-card" style={{ padding: '24px' }}>
        
        {/* Search filter */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ position: 'relative', width: '320px' }}>
            <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }}><Search size={16} /></span>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search by Tracking Number..."
              value={searchTracking}
              onChange={(e) => setSearchTracking(e.target.value)}
              style={{ paddingLeft: '36px', fontSize: '0.875rem', padding: '8px 12px 8px 36px' }}
            />
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Total Parcels Found: <strong>{parcels.length}</strong>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ color: 'var(--primary)', textAlign: 'center', padding: '40px' }}>Syncing Deliveries...</div>
        ) : parcels.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>No parcels found in the system.</div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Origin Hub</th>
                  <th>Destination Hub</th>
                  <th>Cost</th>
                  <th>Status</th>
                  <th>Tracking ID</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {parcels.map((p) => {
                  const pid = p._id || p.id;
                  return (
                    <tr key={pid}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{p.senderName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.senderEmail}</div>
                      </td>
                      <td>{p.senderServiceCenter} Hub</td>
                      <td>{p.receiverServiceCenter} Hub</td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>৳{p.cost}</td>
                      <td>
                        <span className={`badge badge-${p.status}`}>
                          {getStatusLabel(p.status)}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#fff' }}>
                          {p.tracking_no || 'Unpaid'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button onClick={() => handleOpenLogs(pid)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                            <Eye size={12} /> Log
                          </button>
                          
                          <button 
                            onClick={() => handleOpenManage(p)} 
                            className="btn btn-primary" 
                            style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                            disabled={p.status === 'unpaid' || p.status === 'delivered' || p.status === 'task-completed'}
                          >
                            <Settings size={12} /> Manage
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* TRACKING LOGS MODAL */}
      {showLogsModal && selectedParcel && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Live Dispatch Log</h2>
              <button onClick={() => setShowLogsModal(false)} className="modal-close">&times;</button>
            </div>
            
            <div style={{ textAlign: 'left', marginBottom: '20px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '1.05rem', color: '#fff' }}>{selectedParcel.title}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tracking Code: {selectedParcel.tracking_no}</p>
            </div>

            {/* Stepper component */}
            <div className="stepper-wrapper" style={{ margin: '24px 0', padding: '0 8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginBottom: '8px' }}>
                {/* Progress Line */}
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  left: '10%',
                  right: '10%',
                  height: '3px',
                  background: 'var(--border-glass)',
                  zIndex: 1
                }}></div>
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  left: '10%',
                  width: `${(getStepIndex(selectedParcel.status) / 4) * 80}%`,
                  height: '3px',
                  background: 'var(--success)',
                  boxShadow: '0 0 8px rgba(16, 185, 129, 0.5)',
                  transition: 'width 0.4s ease',
                  zIndex: 1
                }}></div>

                {/* Steps circles */}
                {stepsList.map((step, idx) => {
                  const isCompleted = idx <= getStepIndex(selectedParcel.status);
                  const isActive = idx === getStepIndex(selectedParcel.status);
                  return (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 2, position: 'relative', width: '20%' }}>
                      <div style={{
                        width: '30px',
                        height: '30px',
                        borderRadius: '50%',
                        background: isCompleted ? 'var(--success)' : 'var(--bg-surface)',
                        border: `2px solid ${isCompleted ? 'var(--success)' : 'var(--border-glass)'}`,
                        color: isCompleted ? '#fff' : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                        boxShadow: isActive ? '0 0 10px rgba(16, 185, 129, 0.6)' : 'none',
                        transition: 'all 0.3s ease'
                      }}>
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      <span style={{
                        fontSize: '0.65rem',
                        color: isCompleted ? '#fff' : 'var(--text-muted)',
                        fontWeight: isCompleted ? 600 : 400,
                        marginTop: '8px',
                        textAlign: 'center',
                        lineHeight: '1.2'
                      }}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              <div className="timeline">
                {trackingLogs.map((log, idx) => (
                  <div key={idx} className={`timeline-item ${idx === 0 ? 'active' : ''}`}>
                    <div className="timeline-dot"></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span className="timeline-title" style={{ textTransform: 'capitalize' }}>{getStatusLabel(log.status)}</span>
                      <span className="timeline-date">{new Date(log.date).toLocaleDateString()}</span>
                    </div>
                    <p className="timeline-desc">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ROUTING WORKFLOW MANAGEMENT MODAL */}
      {showManageModal && selectedParcel && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Manage Delivery Pipeline</h2>
              <button onClick={() => setShowManageModal(false)} className="modal-close">&times;</button>
            </div>

            <div style={{ textAlign: 'left', marginBottom: '20px', fontSize: '0.9rem', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-glass)', paddingBottom: '12px' }}>
              <p><strong>Parcel Name:</strong> {selectedParcel.title}</p>
              <p><strong>Status:</strong> <span style={{ color: 'var(--primary)', textTransform: 'uppercase', fontWeight: 'bold' }}>{selectedParcel.status}</span></p>
              <p><strong>Routing:</strong> {selectedParcel.senderServiceCenter} Hub ➔ {selectedParcel.receiverServiceCenter} Hub</p>
            </div>

            {/* Workflow steps based on current status */}
            <div style={{ textAlign: 'left', minHeight: '180px' }}>
              
              {/* Step 1: Paid -> Assign Pickup Rider */}
              {selectedParcel.status === 'paid' && (
                <div>
                  <h4 style={{ color: '#fff', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}><Truck size={16} /> Step 1: Assign Pickup Rider</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Select a rider who is active in the origin region ({selectedParcel.senderRegion}) to fetch the parcel.
                  </p>
                  
                  <div className="form-group">
                    <label>Active Riders</label>
                    <select 
                      className="form-control" 
                      value={assignRiderEmail} 
                      onChange={(e) => setAssignRiderEmail(e.target.value)}
                    >
                      <option value="">-- Select Rider --</option>
                      {riders.map((r, i) => (
                        <option key={i} value={r.email}>{r.name} ({r.email})</option>
                      ))}
                    </select>
                  </div>
                  
                  <button onClick={() => handleAssignRider('pickup')} className="btn btn-primary w-full" style={{ padding: '12px' }}>
                    Assign Pickup Task
                  </button>
                </div>
              )}

              {/* Step 2: Rider picked up -> Confirm arrival at warehouse */}
              {selectedParcel.status === 'in-transit' && (
                selectedParcel.senderServiceCenter !== selectedParcel.receiverServiceCenter ? (
                  <div>
                    <h4 style={{ color: '#fff', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}><MapPin size={16} /> Step 2: Confirm Origin Warehouse Arrival</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                      The parcel is currently in transit with the pickup rider. Confirm its arrival at the origin center: <strong>{selectedParcel.senderServiceCenter} Hub</strong>.
                    </p>
                    
                    <button onClick={() => handleUpdateStatus('reached-service-center')} className="btn btn-success w-full" style={{ padding: '12px' }}>
                      Confirm Warehouse Arrival
                    </button>
                  </div>
                ) : (
                  <div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      Origin and Destination service hubs are the SAME. The parcel is being processed directly by the pickup rider. Once delivery verification is completed by the rider, the parcel will mark as delivered.
                    </p>
                  </div>
                )
              )}

              {/* Step 3: Reached warehouse -> Ship out */}
              {selectedParcel.status === 'reached-service-center' && (
                <div>
                  <h4 style={{ color: '#fff', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}><Navigation size={16} /> Step 3: Ship to Destination Warehouse</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                    Parcel is safe at origin hub. Authorize transport shipping to destination center: <strong>{selectedParcel.receiverServiceCenter} Hub</strong>.
                  </p>
                  
                  <button onClick={() => handleUpdateStatus('shipped')} className="btn btn-primary w-full" style={{ padding: '12px' }}>
                    Ship Out Parcel
                  </button>
                </div>
              )}

              {/* Step 4: Shipped -> Assign Delivery Rider */}
              {selectedParcel.status === 'shipped' && (
                <div>
                  <h4 style={{ color: '#fff', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}><Truck size={16} /> Step 4: Assign Delivery Rider</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                    Parcel has arrived at destination region ({selectedParcel.receiverRegion}). Assign a delivery rider to perform final checkout.
                  </p>
                  
                  <div className="form-group">
                    <label>Active Riders</label>
                    <select 
                      className="form-control" 
                      value={assignRiderEmail} 
                      onChange={(e) => setAssignRiderEmail(e.target.value)}
                    >
                      <option value="">-- Select Rider --</option>
                      {riders.map((r, i) => (
                        <option key={i} value={r.email}>{r.name} ({r.email})</option>
                      ))}
                    </select>
                  </div>
                  
                  <button onClick={() => handleAssignRider('delivery')} className="btn btn-primary w-full" style={{ padding: '12px' }}>
                    Assign Delivery Task
                  </button>
                </div>
              )}

              {/* Step 5: Ready for delivery / delivered */}
              {(selectedParcel.status === 'ready-to-pickup' || selectedParcel.status === 'ready-for-delivery') && (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Clock size={36} style={{ color: 'var(--warning)', marginBottom: '12px' }} />
                  <h4 style={{ color: '#fff', marginBottom: '6px' }}>Awaiting Rider Action</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Rider has been assigned. The system is waiting for the rider to verify tracking and confirm pickup/delivery.
                  </p>
                </div>
              )}

            </div>
            
            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-glass)', paddingTop: '16px' }}>
              <button onClick={() => setShowManageModal(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDeliveries;
