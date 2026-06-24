import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { 
  DollarSign, Package, CheckCircle, ClipboardList, 
  MapPin, Phone, CheckSquare 
} from 'lucide-react';

function RiderHome() {
  const { user } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [availableRequests, setAvailableRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Verification Modal State
  const [selectedTask, setSelectedTask] = useState(null);
  const [trackingInput, setTrackingInput] = useState('');
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const sRes = await axios.get(`${API_URL}/stats/rider/${user.email}`);
      setStats(sRes.data);

      const tRes = await axios.get(`${API_URL}/parcels/rider/${user.email}`);
      // Only show tasks that are assigned and require action
      const activeTasks = tRes.data.filter(t => 
        t.status === 'ready-to-pickup' || 
        t.status === 'in-transit' ||
        t.status === 'ready-for-delivery'
      );
      setTasks(activeTasks);

      // Fetch unassigned available requests
      const aRes = await axios.get(`${API_URL}/parcels/available`);
      setAvailableRequests(aRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Process Accept Task
  const handleAcceptTask = async (task) => {
    const tid = task._id || task.id;
    const isPickup = task.status === 'paid';
    const type = isPickup ? 'pickup' : 'delivery';

    Swal.fire({
      title: `Accept ${isPickup ? 'Pickup' : 'Delivery'}?`,
      text: `Do you want to accept this request for "${task.title}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Accept',
      cancelButtonText: 'Cancel',
      background: '#10141e',
      color: '#f3f4f6',
      confirmButtonColor: '#10b981',
      cancelButtonColor: 'rgba(255,255,255,0.08)'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.patch(`${API_URL}/parcels/${tid}/accept`, { type });
          Swal.fire({
            title: 'Accepted!',
            text: 'Task successfully added to your operations queue.',
            icon: 'success',
            background: '#10141e',
            color: '#f3f4f6',
            confirmButtonColor: '#ff4d6d'
          });
          loadData();
        } catch (err) {
          Swal.fire('Error', err.response?.data?.error || 'Failed to accept task', 'error');
        }
      }
    });
  };

  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => {
      loadData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [user]);

  // Open Verify modal
  const handleOpenVerify = (task) => {
    setSelectedTask(task);
    setTrackingInput('');
    setShowVerifyModal(true);
  };

  // Process Handoff to Warehouse
  const handleWarehouseHandoff = async (task) => {
    const tid = task._id || task.id;
    Swal.fire({
      title: 'Confirm Warehouse Handoff',
      text: `Have you dropped off the parcel "${task.title}" at the origin warehouse (${task.senderServiceCenter} Hub)?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, Handed Over',
      cancelButtonText: 'Cancel',
      background: '#10141e',
      color: '#f3f4f6',
      confirmButtonColor: '#ff4d6d',
      cancelButtonColor: 'rgba(255,255,255,0.08)'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.patch(`${API_URL}/parcels/${tid}/status`, {
            status: 'reached-service-center'
          });
          Swal.fire({
            title: 'Handoff Confirmed!',
            text: 'Parcel has been marked as received at origin warehouse.',
            icon: 'success',
            background: '#10141e',
            color: '#f3f4f6',
            confirmButtonColor: '#ff4d6d'
          });
          loadData();
        } catch (err) {
          Swal.fire('Error', err.response?.data?.error || 'Failed to confirm handoff', 'error');
        }
      }
    });
  };

  // Process Confirm Pickup/Delivery API
  const handleConfirmTask = async (e) => {
    e.preventDefault();
    if (!trackingInput) return;

    const tid = selectedTask._id || selectedTask.id;
    const isPickup = selectedTask.status === 'ready-to-pickup';
    
    // Determine target status
    let nextStatus = 'delivered';
    if (isPickup) {
      nextStatus = selectedTask.senderServiceCenter === selectedParcelDestination() ? 'ready-for-delivery' : 'in-transit';
    }

    // Helper inside
    function selectedParcelDestination() {
      return selectedTask.receiverServiceCenter;
    }

    try {
      await axios.patch(`${API_URL}/parcels/${tid}/status`, {
        status: isPickup ? nextStatus : 'delivered',
        confirmTrackingNo: trackingInput
      });

      Swal.fire({
        title: 'Verified!',
        text: isPickup ? 'Parcel picked up and transit log updated.' : 'Parcel delivered successfully.',
        icon: 'success',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });

      setShowVerifyModal(false);
      loadData();
    } catch (err) {
      Swal.fire({
        title: 'Verification Failed',
        text: err.response?.data?.error || 'Tracking number incorrect',
        icon: 'error',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });
    }
  };

  // Pie chart data
  const chartData = [
    { name: 'Pending Pickup', value: stats?.toPickUp || 0, color: '#f59e0b' },
    { name: 'Pending Delivery', value: stats?.toDeliver || 0, color: '#3b82f6' },
    { name: 'Completed Tasks', value: stats?.completed || 0, color: '#10b981' }
  ].filter(d => d.value > 0);

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Rider Portal</h1>
          <p>Assigned pickups and deliveries. Verify tracking IDs upon handoff.</p>
        </div>
      </div>

      {/* Stats Counter badges */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}><DollarSign /></div>
          <div className="stat-info">
            <div className="stat-value">৳{stats?.earnings || 0}</div>
            <div className="stat-label">Total Earnings</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}><ClipboardList /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.toPickUp || 0}</div>
            <div className="stat-label">Pickups Pending</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}><Package /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.toDeliver || 0}</div>
            <div className="stat-label">Deliveries Pending</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}><CheckCircle /></div>
          <div className="stat-info">
            <div className="stat-value">{stats?.completed || 0}</div>
            <div className="stat-label">Completed Runs</div>
          </div>
        </div>
      </div>

      {/* Grid: Task Table & Pie Chart */}
      <div className="grid-2">
        
        {/* Left Side: Tasks list table */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckSquare size={18} style={{ color: 'var(--primary)' }} /> Current Operations
          </h2>

          {loading ? (
            <div style={{ color: 'var(--primary)', textAlign: 'center', padding: '30px' }}>Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '30px' }}>
              Awesome! No pending tasks. Enjoy your break!
            </div>
          ) : (
            <div className="table-container">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Task</th>
                    <th>Address Details</th>
                    <th>Contact</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((t) => {
                    const tid = t._id || t.id;
                    const isPickup = t.status === 'ready-to-pickup';
                    const isInTransit = t.status === 'in-transit';
                    return (
                      <tr key={tid}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#fff' }}>{t.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Hub: {isPickup || isInTransit ? t.senderServiceCenter : t.receiverServiceCenter}</div>
                        </td>
                        <td>
                          <span className={`badge badge-${t.status}`}>
                            {isPickup ? 'PickUp' : isInTransit ? 'In Transit' : 'Delivery'}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.85rem', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={isPickup || isInTransit ? t.senderAddress : t.receiverAddress}>
                            <MapPin size={12} style={{ display: 'inline', marginRight: '2px' }} />
                            {isPickup || isInTransit ? t.senderAddress : t.receiverAddress}
                          </div>
                        </td>
                        <td>
                          <div>{isPickup || isInTransit ? t.senderName : t.receiverName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{isPickup || isInTransit ? t.senderContact : t.receiverContact}</div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {isInTransit ? (
                            <button 
                              onClick={() => handleWarehouseHandoff(t)} 
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', borderColor: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' }}
                            >
                              Confirm Handoff
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleOpenVerify(t)} 
                              className={`btn ${isPickup ? 'btn-primary' : 'btn-success'}`}
                              style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                            >
                              {isPickup ? 'Verify Pickup' : 'Delivery Completed'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Side: Pie Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '380px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px', textAlign: 'left' }}>
            Operations Summary
          </h2>

          {chartData.length === 0 ? (
            <div style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No operation statistics yet.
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

      {/* Available Requests Section */}
      <div className="glass-card" style={{ padding: '24px', marginTop: '30px' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Package size={18} style={{ color: 'var(--primary)' }} /> Available Shipment Requests
        </h2>

        {availableRequests.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '30px' }}>
            No unassigned delivery or pickup requests available at the moment.
          </div>
        ) : (
          <div className="table-container">
            <table className="glass-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Request Type</th>
                  <th>Route</th>
                  <th>Address</th>
                  <th>Charge</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {availableRequests.map((r) => {
                  const rid = r._id || r.id;
                  const isPickup = r.status === 'paid';
                  return (
                    <tr key={rid}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{r.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Weight: {r.weight} kg</div>
                      </td>
                      <td>
                        <span className={`badge badge-${isPickup ? 'paid' : 'shipped'}`}>
                          {isPickup ? 'Unassigned Pickup' : 'Unassigned Delivery'}
                        </span>
                      </td>
                      <td>{r.senderServiceCenter} Hub ➔ {r.receiverServiceCenter} Hub</td>
                      <td>
                        <div style={{ fontSize: '0.85rem' }}>
                          {isPickup ? r.senderAddress : r.receiverAddress}
                        </div>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>৳{r.cost}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          onClick={() => handleAcceptTask(r)}
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        >
                          Accept Request
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* VERIFY TRACKING CODE MODAL */}
      {showVerifyModal && selectedTask && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{selectedTask.status === 'ready-to-pickup' ? 'Verify Pickup Code' : 'Delivery Completed'}</h2>
              <button onClick={() => setShowVerifyModal(false)} className="modal-close">&times;</button>
            </div>

            <form onSubmit={handleConfirmTask} style={{ textAlign: 'left' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
                {selectedTask.status === 'ready-to-pickup' 
                  ? 'Ask the sender for the unique 6-digit tracking verification code to complete pickup.' 
                  : 'Ask the receiver for the unique 6-digit tracking verification code to confirm delivery.'
                }
                <br />
                <span style={{ color: 'var(--warning)', fontSize: '0.85rem', display: 'block', marginTop: '6px' }}>
                  🔑 Mock Verification Key: <strong>{selectedTask.tracking_no}</strong>
                </span>
              </p>

              <div className="form-group">
                <label>6-Digit Tracking ID</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. 562941" 
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value.replace(/\D/g, ''))}
                  style={{ textAlign: 'center', fontSize: '1.25rem', letterSpacing: '4px', fontWeight: 'bold' }}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ padding: '12px' }}>
                Delivery Completed
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default RiderHome;
