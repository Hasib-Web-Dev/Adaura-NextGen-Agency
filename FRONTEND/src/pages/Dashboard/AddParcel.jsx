import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { Info, Truck, Landmark, User, FileText, CheckCircle2 } from 'lucide-react';

function AddParcel() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Seeding lists
  const [divisions, setDivisions] = useState([]);
  const [warehouses, setWarehouses] = useState([]);

  // Form Fields
  const [type, setType] = useState('document');
  const [title, setTitle] = useState('');
  const [weight, setWeight] = useState(1);

  // Sender Fields
  const [senderContact, setSenderContact] = useState(user.contact || '');
  const [senderRegion, setSenderRegion] = useState('');
  const [senderServiceCenter, setSenderServiceCenter] = useState('');
  const [senderAddress, setSenderAddress] = useState('');
  const [senderInstruction, setSenderInstruction] = useState('');

  // Receiver Fields
  const [receiverName, setReceiverName] = useState('');
  const [receiverContact, setReceiverContact] = useState('');
  const [receiverRegion, setReceiverRegion] = useState('');
  const [receiverServiceCenter, setReceiverServiceCenter] = useState('');
  const [receiverAddress, setReceiverAddress] = useState('');
  const [receiverInstruction, setReceiverInstruction] = useState('');

  // Cost calculation
  const [cost, setCost] = useState(60);

  // Load lists on mount
  useEffect(() => {
    const loadStaticData = async () => {
      try {
        const divRes = await axios.get(`${API_URL}/divisions`);
        setDivisions(divRes.data);
        if (divRes.data.length > 0) {
          setSenderRegion(divRes.data[0]);
          setReceiverRegion(divRes.data[0]);
        }

        const whRes = await axios.get(`${API_URL}/warehouses`);
        setWarehouses(whRes.data);
        if (whRes.data.length > 0) {
          setSenderServiceCenter(whRes.data[0].city);
          setReceiverServiceCenter(whRes.data[0].city);
        }
      } catch (err) {
        console.error('Failed to load static dropdown fields:', err);
      }
    };
    loadStaticData();
  }, []);

  // Recalculate price dynamically when dependencies change
  useEffect(() => {
    const calculateCost = () => {
      const isSameCenter = senderServiceCenter === receiverServiceCenter;
      
      if (type === 'document') {
        setCost(isSameCenter ? 60 : 80);
      } else {
        const parsedWeight = Number(weight) || 1;
        if (parsedWeight <= 3) {
          setCost(isSameCenter ? 110 : 150);
        } else {
          const extraWeight = parsedWeight - 3;
          const base = isSameCenter ? 110 : 150;
          let calculated = base + extraWeight * 40;
          if (!isSameCenter) {
            calculated += 40; // extra outside surcharge
          }
          setCost(calculated);
        }
      }
    };

    calculateCost();
  }, [type, weight, senderServiceCenter, receiverServiceCenter]);

  // Handle Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!senderServiceCenter || !receiverServiceCenter) {
      Swal.fire('Error', 'Please select service centers', 'error');
      return;
    }

    const payload = {
      senderName: user.name,
      senderEmail: user.email,
      senderContact,
      senderRegion,
      senderServiceCenter,
      senderAddress,
      senderInstruction,
      receiverName,
      receiverContact,
      receiverRegion,
      receiverServiceCenter,
      receiverAddress,
      receiverInstruction,
      type,
      title,
      weight: type === 'document' ? 0 : Number(weight),
      cost
    };

    // Prompt user with SweetAlert2 cost confirmation
    Swal.fire({
      title: 'Confirm Booking',
      html: `
        <div style="text-align: left; font-size: 0.95rem;">
          <p><strong>Parcel Title:</strong> ${title || 'Untitled'}</p>
          <p><strong>Type:</strong> ${type}</p>
          <p><strong>Route:</strong> ${senderServiceCenter} ➔ ${receiverServiceCenter}</p>
          <hr style="border-color: rgba(255,255,255,0.1); margin: 10px 0;"/>
          <p style="font-size: 1.2rem; color: #ff4d6d; font-weight: bold;">Delivery Charge: ৳${cost}</p>
        </div>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonText: 'Confirm & Save',
      cancelButtonText: 'Cancel',
      background: '#10141e',
      color: '#f3f4f6',
      confirmButtonColor: '#ff4d6d',
      cancelButtonColor: 'rgba(255,255,255,0.08)'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(`${API_URL}/parcels`, payload);
          Swal.fire({
            title: 'Booked!',
            text: 'Parcel registered. Please proceed to payment.',
            icon: 'success',
            background: '#10141e',
            color: '#f3f4f6',
            confirmButtonColor: '#ff4d6d'
          });
          navigate('/dashboard/my-parcels');
        } catch (err) {
          Swal.fire('Failed', err.message || 'Server error', 'error');
        }
      }
    });
  };

  return (
    <div>
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Book a Parcel Delivery</h1>
          <p>Complete the sender, receiver, and parcel parameters below.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '32px' }}>
        
        {/* Section 1: Parcel details */}
        <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>
          <FileText size={18} /> Section 1: Parcel Information
        </h3>

        <div className="grid-2" style={{ gap: '20px', marginBottom: '24px' }}>
          <div className="form-group">
            <label>Parcel Type</label>
            <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="document">Document (Letter / Files)</option>
              <option value="non-document">Non-Document (Package / Box)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Parcel Title</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Legal papers, Clothes packet..." 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
            />
          </div>

          {type === 'non-document' && (
            <div className="form-group">
              <label>Weight (kg)</label>
              <input 
                type="number" 
                className="form-control" 
                min="0.5" 
                step="0.5" 
                value={weight} 
                onChange={(e) => setWeight(e.target.value)} 
                required 
              />
            </div>
          )}
        </div>

        {/* Section 2: Sender Info */}
        <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>
          <User size={18} /> Section 2: Sender Information
        </h3>

        <div className="grid-2" style={{ gap: '20px', marginBottom: '24px' }}>
          <div className="form-group">
            <label>Sender Name</label>
            <input type="text" className="form-control" value={user.name} disabled />
          </div>

          <div className="form-group">
            <label>Contact Number</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="01712345678" 
              value={senderContact} 
              onChange={(e) => setSenderContact(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Region / Division</label>
            <select className="form-control" value={senderRegion} onChange={(e) => setSenderRegion(e.target.value)}>
              {divisions.map((d, i) => <option key={i} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Origin Service Center Hub</label>
            <select className="form-control" value={senderServiceCenter} onChange={(e) => setSenderServiceCenter(e.target.value)}>
              {warehouses.filter(w => w.region === senderRegion).map((w, i) => (
                <option key={i} value={w.city}>{w.city} Hub ({w.district})</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Pickup Address</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Street address, house, apartment..." 
              value={senderAddress} 
              onChange={(e) => setSenderAddress(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Pickup Instruction</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Ring bell, call before arrival..." 
              value={senderInstruction} 
              onChange={(e) => setSenderInstruction(e.target.value)} 
            />
          </div>
        </div>

        {/* Section 3: Receiver Info */}
        <h3 style={{ fontSize: '1.1rem', color: 'var(--primary)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>
          <Landmark size={18} /> Section 3: Receiver Information
        </h3>

        <div className="grid-2" style={{ gap: '20px', marginBottom: '24px' }}>
          <div className="form-group">
            <label>Receiver Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Full Name" 
              value={receiverName} 
              onChange={(e) => setReceiverName(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Contact Number</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="01812345678" 
              value={receiverContact} 
              onChange={(e) => setReceiverContact(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Region / Division</label>
            <select className="form-control" value={receiverRegion} onChange={(e) => setReceiverRegion(e.target.value)}>
              {divisions.map((d, i) => <option key={i} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Destination Service Center Hub</label>
            <select className="form-control" value={receiverServiceCenter} onChange={(e) => setReceiverServiceCenter(e.target.value)}>
              {warehouses.filter(w => w.region === receiverRegion).map((w, i) => (
                <option key={i} value={w.city}>{w.city} Hub ({w.district})</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Delivery Address</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Street address, house, landmark..." 
              value={receiverAddress} 
              onChange={(e) => setReceiverAddress(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group" style={{ gridColumn: 'span 2' }}>
            <label>Delivery Instruction</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Handover to security if absent..." 
              value={receiverInstruction} 
              onChange={(e) => setReceiverInstruction(e.target.value)} 
            />
          </div>
        </div>

        {/* Cost Review Box */}
        <div style={{ background: 'rgba(255, 77, 109, 0.05)', border: '1px solid rgba(255, 77, 109, 0.2)', padding: '20px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Truck style={{ color: 'var(--primary)' }} />
            <div style={{ textAlign: 'left' }}>
              <h4 style={{ fontWeight: 600 }}>Dynamic Delivery Rate</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Based on weight, shipment type, and distance center hub routing.
              </p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>৳{cost}</span>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => navigate('/dashboard/user')} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Confirm & Book Parcel <CheckCircle2 size={18} />
          </button>
        </div>

      </form>
    </div>
  );
}

export default AddParcel;
