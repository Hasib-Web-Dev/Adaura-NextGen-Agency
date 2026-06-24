import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LottieComponent from 'lottie-react';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, ArrowRight, UserCheck, ShieldAlert, Truck, Eye, EyeOff } from 'lucide-react';

const Lottie = LottieComponent.default || LottieComponent;

import logo from '../assets/logo.png';
import loginAnim from '../animations/login.json';

function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); // dummy field for design, mock auth validates email
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  // Handle standard submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await login(email);
      Swal.fire({
        title: 'Welcome Back!',
        text: 'Login successful.',
        icon: 'success',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      Swal.fire({
        title: 'Error',
        text: err.message || 'Login failed',
        icon: 'error',
        background: '#10141e',
        color: '#f3f4f6',
        confirmButtonColor: '#ff4d6d'
      });
    } finally {
      setLoading(false);
    }
  };

  // Quick Role login helper for testing
  const handleQuickLogin = async (roleEmail) => {
    setLoading(true);
    try {
      await login(roleEmail);
      Swal.fire({
        title: 'Authorized!',
        text: `Logged in as ${roleEmail}`,
        icon: 'success',
        background: '#10141e',
        color: '#f3f4f6',
        timer: 1500,
        showConfirmButton: false
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ minHeight: '100vh', justifyContent: 'center', background: 'var(--bg-app)' }}>
      <div className="grid-2" style={{ maxWidth: '1000px', width: '95%', margin: '0 auto', alignItems: 'center' }}>
        
        {/* Left Hand side: Brand and Animation */}
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', marginBottom: '20px' }}>
            <img src={logo} alt="Logo" style={{ height: '40px' }} />
            <span className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 800 }}>ADAURA</span>
          </Link>
          <div style={{ maxWidth: '350px', margin: '0 auto' }}>
            <Lottie animationData={loginAnim} loop={true} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginTop: '20px' }}>Fastest courier service</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>
            Book parcels, track status, and manage deliveries.
          </p>
        </div>

        {/* Right Hand side: Login box */}
        <div className="glass-card" style={{ padding: '40px 30px' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', textAlign: 'left' }}>Sign In</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '30px', textAlign: 'left' }}>
            Enter your details below or use one-click testing shortcuts.
          </p>

          <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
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
              <label>Password (Any for testing)</label>
              <div className="input-icon-wrapper" style={{ position: 'relative' }}>
                <span className="input-icon"><Lock size={18} /></span>
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: '44px' }}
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
              {loading ? 'Authenticating...' : 'Sign In'} <LogIn size={18} />
            </button>
          </form>

          {/* Social / Registration link */}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '24px' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>Register Here <ArrowRight size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /></Link>
          </p>



        </div>

      </div>
    </div>
  );
}

export default Login;
