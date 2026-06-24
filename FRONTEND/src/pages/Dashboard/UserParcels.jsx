import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { 
  Search, Eye, Trash2, CreditCard, 
  MapPin, Clock, Navigation, CheckCircle 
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

function UserParcels() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Tabs: 'bookings' or 'payments'
  const [activeTab, setActiveTab] = useState('bookings');
  
  const [parcels, setParcels] = useState([]);
  const [payments, setPayments] = useState([]);
  const [searchPhone, setSearchPhone] = useState('');
  const [loading, setLoading] = useState(true);

  // Tracking Modal State
  const [trackingParcel, setTrackingParcel] = useState(null);
  const [trackingLogs, setTrackingLogs] = useState([]);
  const [showModal, setShowModal] = useState(false);

  // Load User Data
  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      // Get Parcels
      const pRes = await axios.get(`${API_URL}/parcels/sender/${user.email}${searchPhone ? `?phone=${searchPhone}` : ''}`);
      setParcels(pRes.data);

      // Get Payments
      const payRes = await axios.get(`${API_URL}/payments/history/${user.email}`);
      setPayments(payRes.data);
    } catch (err) {
      console.error('Failed to load user parcels:', err);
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
  }, [user, searchPhone]);

  // Handle Delete Unpaid Parcel
  const handleDelete = async (id) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to cancel and delete this unpaid booking?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'No',
      background: '#10141e',
      color: '#f3f4f6',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: 'rgba(255,255,255,0.08)'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`${API_URL}/parcels/${id}`);
          Swal.fire({
            title: 'Deleted',
            text: 'Booking deleted successfully.',
            icon: 'success',
            background: '#10141e',
            color: '#f3f4f6',
            confirmButtonColor: '#ff4d6d'
          });
          loadData();
        } catch (err) {
          Swal.fire('Error', err.response?.data?.error || 'Failed to delete', 'error');
        }
      }
    });
  };

  // Open Tracking Modal
  const handleTrack = async (id) => {
    try {
      const res = await axios.get(`${API_URL}/parcels/${id}`);
      setTrackingParcel(res.data.parcel);
      // Sort logs descending by date
      setTrackingLogs(res.data.tracking.reverse());
      setShowModal(true);
    } catch (err) {
      Swal.fire('Failed', 'Could not load tracking logs', 'error');
    }
  };

  // Date Distance helper (e.g. "3 days ago")
  const formatDateDistance = (dateStr) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 60) return `${diffMins || 1} min ago`;
      if (diffHours < 24) return `${diffHours} hours ago`;
      return `${diffDays} days ago`;
    } catch(e) {
      return 'Some time ago';
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Manage Your Shipments</h1>
          <p>Track delivery logs, complete payments, or review transaction receipts.</p>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-glass)', marginBottom: '24px' }}>
        <button 
          onClick={() => setActiveTab('bookings')} 
          className={`btn ${activeTab === 'bookings' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '10px 20px', fontSize: '0.9rem' }}
        >
          My Bookings
        </button>
        <button 
          onClick={() => setActiveTab('payments')} 
          className={`btn ${activeTab === 'payments' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0, padding: '10px 20px', fontSize: '0.9rem' }}
        >
          Payment History
        </button>
      </div>

      {activeTab === 'bookings' ? (
        <div className="glass-card" style={{ padding: '24px' }}>
          {/* Search bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ position: 'relative', width: '320px' }}>
              <span style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted)' }}><Search size={16} /></span>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Search by receiver mobile..."
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
                style={{ paddingLeft: '36px', fontSize: '0.875rem', padding: '8px 12px 8px 36px' }}
              />
            </div>
            
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Total Parcels Found: <strong>{parcels.length}</strong>
            </div>
          </div>

          {/* Table */}
          {loading ? (
            <div style={{ color: 'var(--primary)', textAlign: 'center', padding: '40px' }}>Syncing Parcels...</div>
          ) : parcels.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
              No bookings found. Click "Book Parcel" to submit one.
            </div>
          ) : (
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Parcel Title</th>
                    <th>Receiver Info</th>
                    <th>Destination</th>
                    <th>Charge</th>
                    <th>Status</th>
                    <th>Tracking Code</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {parcels.map((p) => {
                    const pid = p._id || p.id;
                    return (
                      <tr key={pid}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#fff' }}>{p.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Type: {p.type}</div>
                        </td>
                        <td>
                          <div>{p.receiverName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.receiverContact}</div>
                        </td>
                        <td>{p.receiverServiceCenter} Hub</td>
                        <td style={{ fontWeight: 600, color: 'var(--primary)' }}>৳{p.cost}</td>
                        <td>
                          <span className={`badge badge-${p.status}`}>
                            {getStatusLabel(p.status)}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: '#fff' }}>
                            {p.tracking_no || 'Pending Payment'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            {p.status === 'unpaid' ? (
                              <>
                                <Link to={`/dashboard/pay/${pid}`} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                                  <CreditCard size={12} /> Pay
                                </Link>
                                <button onClick={() => handleDelete(pid)} className="btn btn-danger" style={{ padding: '6px', fontSize: '0.75rem' }}>
                                  <Trash2 size={12} />
                                </button>
                              </>
                            ) : (
                              <button onClick={() => handleTrack(pid)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                                <Navigation size={12} /> Track
                              </button>
                            )}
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
      ) : (
        /* Tab 2: Payments History */
        <div className="glass-card" style={{ padding: '24px' }}>
          {loading ? (
            <div style={{ color: 'var(--primary)', textAlign: 'center', padding: '40px' }}>Loading History...</div>
          ) : payments.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
              No payments made yet. Go to bookings to process unpaid items.
            </div>
          ) : (
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Parcel Name</th>
                    <th>Card Details</th>
                    <th>Transaction ID</th>
                    <th>Paid Amount</th>
                    <th>Transaction Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p, idx) => (
                    <tr key={p._id || idx}>
                      <td style={{ fontWeight: 600, color: '#fff' }}>{p.parcelName}</td>
                      <td>{p.cardName}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{p.transaction_id}</td>
                      <td style={{ color: 'var(--success)', fontWeight: 600 }}>৳{p.amount}</td>
                      <td>
                        <div>{new Date(p.date).toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{formatDateDistance(p.date)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TRACKING TIMELINE MODAL */}
      {showModal && trackingParcel && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2 className="modal-title">Live Tracking Log</h2>
              <button onClick={() => setShowModal(false)} className="modal-close">&times;</button>
            </div>
            
            <div style={{ textAlign: 'left', marginBottom: '20px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '14px' }}>
              <h3 style={{ fontSize: '1.05rem', color: '#fff' }}>{trackingParcel.title}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Tracking ID: <span style={{ color: 'var(--primary)', fontFamily: 'monospace', fontWeight: 'bold' }}>{trackingParcel.tracking_no}</span>
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginTop: '6px', color: 'var(--text-muted)' }}>
                <span>Route: {trackingParcel.senderServiceCenter} ➔ {trackingParcel.receiverServiceCenter}</span>
                <span>Rider: {trackingParcel.deliveryRider || trackingParcel.pickupRider || 'Unassigned'}</span>
              </div>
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
                  width: `${(getStepIndex(trackingParcel.status) / 4) * 80}%`,
                  height: '3px',
                  background: 'var(--success)',
                  boxShadow: '0 0 8px rgba(16, 185, 129, 0.5)',
                  transition: 'width 0.4s ease',
                  zIndex: 1
                }}></div>

                {/* Steps circles */}
                {stepsList.map((step, idx) => {
                  const isCompleted = idx <= getStepIndex(trackingParcel.status);
                  const isActive = idx === getStepIndex(trackingParcel.status);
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

            {/* Timeline component */}
            <div style={{ maxHeight: '350px', overflowY: 'auto', paddingRight: '8px' }}>
              <div className="timeline">
                {trackingLogs.map((log, idx) => (
                  <div key={idx} className={`timeline-item ${idx === 0 ? 'active' : ''}`}>
                    <div className="timeline-dot"></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="timeline-title" style={{ textTransform: 'capitalize' }}>
                        {getStatusLabel(log.status)}
                      </span>
                      <span className="timeline-date">{formatDateDistance(log.date)}</span>
                    </div>
                    <p className="timeline-desc">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowModal(false)} className="btn btn-secondary">
                Close Timeline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserParcels;
