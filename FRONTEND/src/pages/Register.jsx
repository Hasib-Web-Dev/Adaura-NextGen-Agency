import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LottieComponent from 'lottie-react';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, UserPlus, ArrowLeft, Phone, Image, Eye, EyeOff } from 'lucide-react';

const Lottie = LottieComponent.default || LottieComponent;

import logo from '../assets/logo.png';
import registerAnim from '../animations/register.json';

function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [photoURL, setPhotoURL] = useState('');
  const [role, setRole] = useState('user');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register(email, name, photoURL, role, phone);
      Swal.fire({
        title: 'Success!',
        text: 'Account created successfully.',
        icon: 'success',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.message || 'Registration failed',
        icon: 'error',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh', justifyContent: 'center', background: 'var(--bg-app)' }}>
      <div className="grid-2" style={{ maxWidth: '1000px', width: '95%', margin: '0 auto', alignItems: 'center' }}>
        
        {/* Left column: Lottie & Info */}
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', marginBottom: '20px' }}>
            <img src={logo} alt="Logo" style={{ height: '40px' }} />
            <span className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800 }}>ADAURA</span>
          </Link>
          <div style={{ maxWidth: '350px', margin: '0 auto' }}>
            <Lottie animationData={registerAnim} loop={true} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '20px' }}>Join the Network</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>
            Fast sign up to book shipping tasks or deliver parcels.
          </p>
        </div>

        {/* Right column: Form */}
        <div className="glass-card" style={{ padding: '35px 30px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Link to="/login" style={{ color: 'var(--text-muted)' }}><ArrowLeft size={20} /></Link>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Create Account</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px', textAlign: 'left' }}>
            Enter your details below to set up your account.
          </p>

          <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-icon-wrapper">
                <span className="input-icon"><User size={18} /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-icon-wrapper">
                <span className="input-icon"><Mail size={18} /></span>
                <input
                  type="email"
                  className="form-control"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Register As</label>
              <select 
                className="form-control" 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="user">User (Customer)</option>
                <option value="rider">Rider (Delivery Agent)</option>
              </select>
            </div>

            <div className="grid-2" style={{ gap: '16px', marginBottom: 0 }}>
              <div className="form-group">
                <label>Contact Phone</label>
                <div className="input-icon-wrapper">
                  <span className="input-icon"><Phone size={18} /></span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="01712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Photo URL</label>
                <div className="input-icon-wrapper">
                  <span className="input-icon"><Image size={18} /></span>
                  <input
                    type="url"
                    className="form-control"
                    placeholder="https://example.com/avatar.jpg"
                    value={photoURL}
                    onChange={(e) => setPhotoURL(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                <span className="input-icon"><Lock size={18} /></span>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: '44px' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: 0,
                    zIndex: 10
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" style={{ padding: '14px', fontSize: '1rem', marginTop: '10px' }} disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign Up'} <UserPlus size={18} />
            </button>
          </form>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '20px' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
          </p>

        </div>

      </div>
    </div>
  );
}

export default Register;
