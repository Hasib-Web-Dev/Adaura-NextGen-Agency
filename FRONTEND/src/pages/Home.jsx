import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { 
  ArrowRight, Shield, Truck, Clock, Star, 
  MapPin, Users, Award, ShieldCheck, Sun, Moon,
  ChevronLeft, ChevronRight
} from 'lucide-react';

// Import local assets
import logo from '../assets/logo.png';
import banner1 from '../assets/banner/banner1.png';
import banner2 from '../assets/banner/banner2.png';
import banner3 from '../assets/banner/banner3.png';
import liveTracking from '../assets/live-tracking.png';
import safeDelivery from '../assets/safe-delivery.png';
import deliveryVan from '../assets/delivery-van.png';

function Home() {
  const { user, logout, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();
  
  // States
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    parcelsBooked: 2450,
    parcelsDelivered: 1980,
    activeUsers: 840
  });

  const bannerImages = [banner1, banner2, banner3];

  const slides = [
    {
      titlePart1: 'Swift & Secure',
      titlePart2: 'Door-to-Door Delivery',
      subtitle: 'AdAura Nextgen Agency simplifies your home and office parcel logistics across all 64 districts in Bangladesh with secure OTP-based delivery.',
      btn1Text: 'Book a Parcel',
      btn1Link: '/login',
      btn1Icon: <ArrowRight size={18} />,
      btn2Text: 'Check Coverage',
      btn2Link: '/coverage'
    },
    {
      titlePart1: 'Next-Gen Warehouse',
      titlePart2: 'Automated Sorting Hubs',
      subtitle: 'Our automated regional facilities guarantee secure parcel sorting and lightning-fast logistics handoffs.',
      btn1Text: 'Explore Network',
      btn1Link: '/coverage',
      btn1Icon: <ArrowRight size={18} />,
      btn2Text: 'Book Shipping',
      btn2Link: '/login'
    },
    {
      titlePart1: 'Live GPS Route',
      titlePart2: 'Real-Time Tracking',
      subtitle: 'Monitor your shipments in real time and verify deliveries instantly using secure SMS OTP codes.',
      btn1Text: 'Book a Delivery',
      btn1Link: '/login',
      btn1Icon: <ArrowRight size={18} />,
      btn2Text: 'Coverage Map',
      btn2Link: '/coverage'
    }
  ];

  // Banner slider automatic cycle (pauses on hover, resets timer on manual changes)
  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % bannerImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isHovered, currentSlide, bannerImages.length]);

  const handlePrevSlide = () => {
    setCurrentSlide(prev => (prev - 1 + bannerImages.length) % bannerImages.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide(prev => (prev + 1) % bannerImages.length);
  };

  // Fetch Services & Reviews
  useEffect(() => {
    const fetchData = async () => {
      try {
        const sRes = await axios.get(`${API_URL}/services`);
        setServices(sRes.data);
        
        const rRes = await axios.get(`${API_URL}/reviews`);
        setReviews(rRes.data.slice(0, 6)); // Display top 6 reviews
      } catch (err) {
        console.error('Error fetching landing data:', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="app-container">
      {/* Navigation Navbar */}
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          <img src={logo} alt="AdAura Logo" />
          <span className="gradient-text">ADAURA</span>
        </Link>
        <ul className="nav-links">
          <li><Link to="/" className="nav-link active">Home</Link></li>
          <li><Link to="/coverage" className="nav-link">Coverage Area</Link></li>
          {user ? (
            <>
              <li><Link to="/dashboard" className="nav-link">Dashboard</Link></li>
              <li>
                <button onClick={logout} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <li><Link to="/login" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.9rem' }}>Login</Link></li>
          )}
          <li>
            <button 
              onClick={toggleTheme} 
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-glass)',
                color: 'var(--text-main)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px',
                borderRadius: '50%',
                transition: 'var(--transition-smooth)',
                width: '36px',
                height: '36px'
              }}
              title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </li>
        </ul>
      </nav>

      {/* Hero Section / Banner Slider */}
      <div 
        className="hero-section" 
        style={{ 
          padding: 0, 
          position: 'relative',
          height: '600px',
          background: theme === 'light' ? '#f5f6f8' : '#090b0f',
          transition: 'background 0.5s ease'
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {bannerImages.map((imgSrc, idx) => (
          <img
            key={idx}
            src={imgSrc}
            alt={`Banner ${idx}`}
            className="hero-bg"
            style={{
              opacity: currentSlide === idx ? (theme === 'light' ? 0.25 : 0.4) : 0,
              transition: 'opacity 1s ease-in-out',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        ))}
        
        {/* Dynamic Glassmorphic Card Overlay */}
        <div 
          key={currentSlide}
          className="hero-content-card glass-card slide-fade-in" 
          style={{
            maxWidth: '750px',
            padding: '48px 40px',
            margin: '0 20px',
            background: theme === 'light' ? 'rgba(255, 255, 255, 0.75)' : 'rgba(16, 20, 30, 0.65)',
            borderColor: theme === 'light' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.08)',
            boxShadow: theme === 'light' ? '0 20px 40px rgba(0, 0, 0, 0.06)' : '0 20px 40px rgba(0, 0, 0, 0.4)',
            borderRadius: '24px',
            zIndex: 10,
            transition: 'var(--transition-smooth)'
          }}
        >
          <h1 className="hero-title" style={{ 
            fontSize: '3.2rem', 
            fontWeight: 800, 
            color: 'var(--text-header)',
            lineHeight: '1.25',
            marginBottom: '20px',
            transition: 'var(--transition-smooth)'
          }}>
            {slides[currentSlide].titlePart1} <br/>
            <span className="gradient-text">{slides[currentSlide].titlePart2}</span>
          </h1>
          <p className="hero-subtitle" style={{ 
            fontSize: '1.1rem', 
            color: 'var(--text-main)', 
            maxWidth: '600px', 
            margin: '0 auto 36px',
            lineHeight: '1.6',
            transition: 'var(--transition-smooth)'
          }}>
            {slides[currentSlide].subtitle}
          </p>
          <div className="hero-buttons">
            <Link to={slides[currentSlide].btn1Link} className="btn btn-primary btn-lg">
              {slides[currentSlide].btn1Text} {slides[currentSlide].btn1Icon}
            </Link>
            <Link to={slides[currentSlide].btn2Link} className="btn btn-secondary btn-lg" style={{
              background: theme === 'light' ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.05)',
              color: 'var(--text-main)'
            }}>
              {slides[currentSlide].btn2Text}
            </Link>
          </div>
        </div>

        {/* Carousel Arrow Controls */}
        <button 
          onClick={handlePrevSlide}
          className="carousel-control prev"
          aria-label="Previous Slide"
        >
          <ChevronLeft size={24} />
        </button>
        <button 
          onClick={handleNextSlide}
          className="carousel-control next"
          aria-label="Next Slide"
        >
          <ChevronRight size={24} />
        </button>

        {/* Slide Indicator Dots */}
        <div className="carousel-dots">
          {bannerImages.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`carousel-dot ${currentSlide === idx ? 'active' : ''}`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '16px', fontWeight: 800 }}>
          Why Choose <span className="gradient-text">AdAura</span>
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '50px', maxWidth: '600px', margin: '0 auto 50px' }}>
          We provide enterprise-grade logistics infrastructure to help scale your personal tasks or merchant business.
        </p>

        <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ background: 'rgba(255, 77, 109, 0.1)', padding: '16px', borderRadius: '50%', marginBottom: '20px' }}>
              <img src={liveTracking} alt="Live Tracking" style={{ height: '64px' }} />
            </div>
            <h3 style={{ marginBottom: '12px', fontSize: '1.25rem' }}>Real-time GPS Tracking</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Monitor your parcel status in real time and receive SMS updates at each transit station.
            </p>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '16px', borderRadius: '50%', marginBottom: '20px' }}>
              <img src={safeDelivery} alt="Safe Delivery" style={{ height: '64px' }} />
            </div>
            <h3 style={{ marginBottom: '12px', fontSize: '1.25rem' }}>OTP-Verified Delivery</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Parcels are only delivered after confirming a unique 6-digit secure SMS OTP.
            </p>
          </div>

          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '50%', marginBottom: '20px' }}>
              <img src={deliveryVan} alt="Fast Shipping" style={{ height: '64px' }} />
            </div>
            <h3 style={{ marginBottom: '12px', fontSize: '1.25rem' }}>Superfast Logistics</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Express 4-6 hours inner-city delivery and 24-72 hours district-to-district coverage.
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid (Loaded dynamically from services.json) */}
      <section style={{ padding: '80px 24px', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '40px', fontWeight: 800 }}>
            Our Logistics <span className="gradient-text">Services</span>
          </h2>
          
          <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            {services.map((svc, idx) => (
              <div key={idx} className="glass-card" style={{ textAlign: 'left' }}>
                <h3 style={{ color: 'var(--primary)', marginBottom: '12px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={18} /> {svc.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {svc.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section style={{ padding: '60px 24px', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
        <div className="stats-grid" style={{ marginBottom: 0 }}>
          <div className="stat-card" style={{ justifyContent: 'center' }}>
            <div className="stat-icon" style={{ background: 'rgba(255, 77, 109, 0.1)', color: 'var(--primary)' }}>
              <Truck />
            </div>
            <div className="stat-info">
              <div className="stat-value">{stats.parcelsBooked}</div>
              <div className="stat-label">Parcels Booked</div>
            </div>
          </div>
          
          <div className="stat-card" style={{ justifyContent: 'center' }}>
            <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
              <Award />
            </div>
            <div className="stat-info">
              <div className="stat-value">{stats.parcelsDelivered}</div>
              <div className="stat-label">Parcels Delivered</div>
            </div>
          </div>

          <div className="stat-card" style={{ justifyContent: 'center' }}>
            <div className="stat-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--secondary)' }}>
              <Users />
            </div>
            <div className="stat-info">
              <div className="stat-value">{stats.activeUsers}</div>
              <div className="stat-label">Active Users</div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Review Section */}
      <section style={{ padding: '80px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%', borderTop: '1px solid var(--border-glass)' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '40px', fontWeight: 800 }}>
          What Our <span className="gradient-text">Users Say</span>
        </h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px' }}>
          {reviews.map((rev, idx) => (
            <div key={idx} className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'between' }}>
              <div>
                <div style={{ display: 'flex', gap: '4px', marginBottom: '12px', color: '#fbbf24' }}>
                  {[...Array(Math.floor(rev.ratings || 5))].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                  {(rev.ratings % 1 !== 0) && <Star size={16} fill="none" />}
                </div>
                <p style={{ fontSize: '0.95rem', fontStyle: 'italic', marginBottom: '20px', color: 'var(--text-main)' }}>
                  "{rev.review}"
                </p>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                <img src={rev.user_photoURL || 'https://i.ibb.co.com/logo.png'} alt={rev.userName} style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                <div style={{ textAlign: 'left' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{rev.userName}</h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Customer</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '30px', textAlign: 'left', marginBottom: '40px' }}>
          <div style={{ maxWidth: '300px' }}>
            <h3 style={{ color: '#fff', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img src={logo} alt="AdAura Logo" style={{ height: '30px' }} /> ADAURA
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              The most reliable parcel shipping & logistics management system across all 64 districts in Bangladesh.
            </p>
          </div>
          <div>
            <h4 style={{ color: '#fff', marginBottom: '16px' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <li><Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Home</Link></li>
              <li><Link to="/coverage" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Coverage Area</Link></li>
              <li><Link to="/login" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: '#fff', marginBottom: '16px' }}>Legal</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms of Service</a></li>
              <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</a></li>
              <li><a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Pricing Structure</a></li>
            </ul>
          </div>
        </div>
        <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '20px', fontSize: '0.85rem' }}>
          © {new Date().getFullYear()} AdAura Nextgen Agency. All rights reserved. Designed for optimal courier speed.
        </div>
      </footer>
    </div>
  );
}

export default Home;
