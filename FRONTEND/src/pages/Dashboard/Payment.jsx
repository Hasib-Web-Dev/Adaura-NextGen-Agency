import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuth, API_URL } from '../../context/AuthContext';
import { CreditCard, ShieldCheck, ArrowLeft, Loader2, Smartphone, Key, Lock } from 'lucide-react';

function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  // Active payment method: 'card' | 'bkash' | 'nagad' | 'rocket'
  const [paymentMethod, setPaymentMethod] = useState('card');

  // Card Form fields
  const [cardName, setCardName] = useState(user?.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  // Mobile Financial Services (MFS) Form fields
  const [walletNumber, setWalletNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [pin, setPin] = useState('');

  useEffect(() => {
    const fetchParcel = async () => {
      try {
        const res = await axios.get(`${API_URL}/parcels/${id}`);
        setParcel(res.data.parcel);
      } catch (err) {
        console.error(err);
        Swal.fire('Error', 'Could not load parcel details', 'error');
        navigate('/dashboard/my-parcels');
      } finally {
        setLoading(false);
      }
    };
    fetchParcel();
  }, [id, navigate]);

  const handleCardNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = val.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 4);
    const formatted = val.length >= 2 ? `${val.substring(0, 2)}/${val.substring(2, 4)}` : val;
    setExpiry(formatted);
  };

  const handleCvcChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 3);
    setCvc(val);
  };

  const handleWalletNumberChange = (e) => {
    const val = e.target.value.replace(/\D/g, '');
    const limit = paymentMethod === 'rocket' ? 12 : 11;
    setWalletNumber(val.substring(0, limit));
  };

  const handleOtpChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 6);
    setOtp(val);
  };

  const handlePinChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').substring(0, 5);
    setPin(val);
  };

  // Reset fields when switching payment methods
  const handleMethodSwitch = (method) => {
    setPaymentMethod(method);
    setWalletNumber('');
    setOtp('');
    setPin('');
    setCardNumber('');
    setExpiry('');
    setCvc('');
  };

  const handlePay = async (e) => {
    e.preventDefault();

    if (paymentMethod === 'card') {
      if (!cardNumber || !expiry || !cvc) {
        Swal.fire('Error', 'Please fill out card inputs', 'error');
        return;
      }
    } else {
      if (!walletNumber || !otp || !pin) {
        Swal.fire('Error', 'Please fill out account number, OTP, and PIN', 'error');
        return;
      }
      if (walletNumber.length < 11) {
        Swal.fire('Error', 'Invalid account number length', 'error');
        return;
      }
    }

    setProcessing(true);
    
    // Simulate payment processing latency
    setTimeout(async () => {
      try {
        const txId = 'TXN-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        let channelName = 'Credit Card';
        if (paymentMethod === 'bkash') channelName = 'bKash';
        if (paymentMethod === 'nagad') channelName = 'Nagad';
        if (paymentMethod === 'rocket') channelName = 'Rocket';

        const res = await axios.post(`${API_URL}/parcels/${id}/pay`, {
          cardName: paymentMethod === 'card' ? cardName : `${channelName} Wallet (${walletNumber})`,
          transactionId: txId
        });

        Swal.fire({
          title: 'Payment Successful!',
          html: `
            <div style="text-align: left; font-size: 0.95rem;">
              <p>Your payment via <strong>${channelName}</strong> has been successfully processed.</p>
              <p><strong>Tracking ID:</strong> <span style="color: #ff4d6d; font-weight:bold; font-family: monospace;">${res.data.tracking_no}</span></p>
              <p><strong>Transaction ID:</strong> <span style="font-family: monospace;">${res.data.transactionId}</span></p>
            </div>
          `,
          icon: 'success',
          background: '#10141e',
          color: '#f3f4f6',
          confirmButtonColor: '#ff4d6d'
        });

        navigate('/dashboard/my-parcels');
      } catch (err) {
        Swal.fire('Payment Failed', err.response?.data?.error || 'Failed to pay', 'error');
      } finally {
        setProcessing(false);
      }
    }, 2000);
  };

  if (loading) {
    return <div style={{ color: 'var(--primary)', textAlign: 'center', marginTop: '50px' }}>Loading payment details...</div>;
  }

  if (!parcel) {
    return <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '50px' }}>Parcel details missing.</div>;
  }

  // Brand color config for styling active states
  const getBrandStyles = (method) => {
    switch (method) {
      case 'bkash':
        return {
          borderColor: '#e2136e',
          color: '#e2136e',
          glow: 'rgba(226, 19, 110, 0.25)',
          bgColor: 'rgba(226, 19, 110, 0.05)'
        };
      case 'nagad':
        return {
          borderColor: '#f7941d',
          color: '#f7941d',
          glow: 'rgba(247, 148, 29, 0.25)',
          bgColor: 'rgba(247, 148, 29, 0.05)'
        };
      case 'rocket':
        return {
          borderColor: '#8c3c95',
          color: '#8c3c95',
          glow: 'rgba(140, 60, 149, 0.25)',
          bgColor: 'rgba(140, 60, 149, 0.05)'
        };
      case 'card':
      default:
        return {
          borderColor: 'var(--primary)',
          color: '#fff',
          glow: 'var(--primary-glow)',
          bgColor: 'rgba(255, 77, 109, 0.05)'
        };
    }
  };

  const currentStyles = getBrandStyles(paymentMethod);

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Link to="/dashboard/my-parcels" style={{ color: 'var(--text-muted)' }}><ArrowLeft size={20} /></Link>
          <div className="dashboard-title">
            <h1>Secure Checkout</h1>
            <p>Complete payment for parcel booking: <strong>{parcel.title}</strong></p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ maxWidth: '850px', margin: '0 auto', gap: '30px' }}>
        
        {/* Left Side: Summary box */}
        <div className="glass-card" style={{ textAlign: 'left', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px' }}>Order Summary</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.95rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Parcel Title</span>
              <span style={{ fontWeight: 600, color: '#fff' }}>{parcel.title}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Type</span>
              <span style={{ textTransform: 'capitalize', color: '#fff' }}>{parcel.type}</span>
            </div>

            {parcel.type === 'non-document' && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Weight</span>
                <span style={{ color: '#fff' }}>{parcel.weight} kg</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Route</span>
              <span style={{ fontSize: '0.85rem', color: '#fff' }}>{parcel.senderServiceCenter} ➔ {parcel.receiverServiceCenter}</span>
            </div>

            <hr style={{ borderColor: 'var(--border-glass)' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 800 }}>
              <span>Total Charge</span>
              <span style={{ color: 'var(--primary)' }}>৳{parcel.cost}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Payment Form */}
        <div 
          className="glass-card" 
          style={{ 
            borderColor: currentStyles.borderColor,
            boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.37), 0 0 15px -3px ${currentStyles.glow}`
          }}
        >
          {/* Tabs Selector */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '24px' }}>
            
            {/* Card */}
            <button 
              type="button" 
              onClick={() => handleMethodSwitch('card')}
              style={{
                background: paymentMethod === 'card' ? currentStyles.bgColor : 'rgba(255,255,255,0.02)',
                border: `1px solid ${paymentMethod === 'card' ? currentStyles.borderColor : 'var(--border-glass)'}`,
                color: paymentMethod === 'card' ? '#fff' : 'var(--text-muted)',
                borderRadius: '8px',
                padding: '12px 6px',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 600,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                transition: 'var(--transition-smooth)'
              }}
            >
              <CreditCard size={16} style={{ color: paymentMethod === 'card' ? 'var(--primary)' : 'inherit' }} />
              Card
            </button>

            {/* bKash */}
            <button 
              type="button" 
              onClick={() => handleMethodSwitch('bkash')}
              style={{
                background: paymentMethod === 'bkash' ? currentStyles.bgColor : 'rgba(255,255,255,0.02)',
                border: `1px solid ${paymentMethod === 'bkash' ? currentStyles.borderColor : 'var(--border-glass)'}`,
                color: paymentMethod === 'bkash' ? '#e2136e' : 'var(--text-muted)',
                borderRadius: '8px',
                padding: '12px 6px',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                transition: 'var(--transition-smooth)'
              }}
            >
              <span style={{ fontSize: '1rem', lineHeight: '16px' }}>৳b</span>
              bKash
            </button>

            {/* Nagad */}
            <button 
              type="button" 
              onClick={() => handleMethodSwitch('nagad')}
              style={{
                background: paymentMethod === 'nagad' ? currentStyles.bgColor : 'rgba(255,255,255,0.02)',
                border: `1px solid ${paymentMethod === 'nagad' ? currentStyles.borderColor : 'var(--border-glass)'}`,
                color: paymentMethod === 'nagad' ? '#f7941d' : 'var(--text-muted)',
                borderRadius: '8px',
                padding: '12px 6px',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                transition: 'var(--transition-smooth)'
              }}
            >
              <span style={{ fontSize: '1rem', lineHeight: '16px' }}>৳N</span>
              Nagad
            </button>

            {/* Rocket */}
            <button 
              type="button" 
              onClick={() => handleMethodSwitch('rocket')}
              style={{
                background: paymentMethod === 'rocket' ? currentStyles.bgColor : 'rgba(255,255,255,0.02)',
                border: `1px solid ${paymentMethod === 'rocket' ? currentStyles.borderColor : 'var(--border-glass)'}`,
                color: paymentMethod === 'rocket' ? '#8c3c95' : 'var(--text-muted)',
                borderRadius: '8px',
                padding: '12px 6px',
                cursor: 'pointer',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                transition: 'var(--transition-smooth)'
              }}
            >
              <span style={{ fontSize: '1rem', lineHeight: '16px' }}>৳R</span>
              Rocket
            </button>

          </div>

          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {paymentMethod === 'card' && (
              <>
                <CreditCard size={18} style={{ color: 'var(--primary)' }} /> Credit/Debit Card Details
              </>
            )}
            {paymentMethod === 'bkash' && (
              <>
                <span style={{ color: '#e2136e', fontWeight: 'bold' }}>৳b</span> bKash Account Checkout
              </>
            )}
            {paymentMethod === 'nagad' && (
              <>
                <span style={{ color: '#f7941d', fontWeight: 'bold' }}>৳N</span> Nagad Account Checkout
              </>
            )}
            {paymentMethod === 'rocket' && (
              <>
                <span style={{ color: '#8c3c95', fontWeight: 'bold' }}>৳R</span> Rocket Account Checkout
              </>
            )}
          </h2>

          <form onSubmit={handlePay} style={{ textAlign: 'left' }}>
            {paymentMethod === 'card' ? (
              // BANK CARD FIELDS
              <>
                <div className="form-group">
                  <label>Name on Card</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="John Doe"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Card Number</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="4111 2222 3333 4444"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    required
                  />
                </div>

                <div className="grid-2" style={{ gap: '16px', marginBottom: 0 }}>
                  <div className="form-group">
                    <label>Expiration Date</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={handleExpiryChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>CVC / CVV</label>
                    <input 
                      type="password" 
                      className="form-control" 
                      placeholder="123"
                      value={cvc}
                      onChange={handleCvcChange}
                      required
                    />
                  </div>
                </div>
              </>
            ) : (
              // MOBILE FINANCIAL SERVICES (MFS) FIELDS
              <>
                <div className="form-group">
                  <label style={{ textTransform: 'capitalize' }}>
                    {paymentMethod} Wallet Number
                  </label>
                  <div className="input-icon-wrapper">
                    <span className="input-icon"><Smartphone size={16} /></span>
                    <input 
                      type="tel" 
                      className="form-control" 
                      placeholder={paymentMethod === 'rocket' ? "017XXXXXXXXX (12 digits)" : "017XXXXXXXX (11 digits)"}
                      value={walletNumber}
                      onChange={handleWalletNumberChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid-2" style={{ gap: '16px', marginBottom: 0 }}>
                  <div className="form-group">
                    <label>OTP Verification Code</label>
                    <div className="input-icon-wrapper">
                      <span className="input-icon"><Key size={16} /></span>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="6-digit OTP"
                        value={otp}
                        onChange={handleOtpChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Wallet PIN</label>
                    <div className="input-icon-wrapper">
                      <span className="input-icon"><Lock size={16} /></span>
                      <input 
                        type="password" 
                        className="form-control" 
                        placeholder="PIN Code"
                        value={pin}
                        onChange={handlePinChange}
                        required
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <button 
              type="submit" 
              className="btn w-full" 
              style={{ 
                padding: '14px', 
                marginTop: '20px',
                background: currentStyles.borderColor,
                color: '#fff',
                fontWeight: 700
              }} 
              disabled={processing}
            >
              {processing ? (
                <>
                  <Loader2 className="animate-spin" size={16} /> Processing payment...
                </>
              ) : (
                <>
                  Pay ৳{parcel.cost} Now
                </>
              )}
            </button>
          </form>

          <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--success)' }}>
            <ShieldCheck size={16} /> Secured by Mock-Payment Gateway
          </div>
        </div>

      </div>
    </div>
  );
}

export default Payment;
