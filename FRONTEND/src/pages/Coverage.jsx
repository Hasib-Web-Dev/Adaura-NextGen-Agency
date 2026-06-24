import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth, API_URL } from '../context/AuthContext';
import { Search, MapPin, CheckCircle, ChevronRight } from 'lucide-react';

import logo from '../assets/logo.png';

function Coverage() {
  const { user, logout } = useAuth();
  const [warehouses, setWarehouses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredWarehouses, setFilteredWarehouses] = useState([]);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const res = await axios.get(`${API_URL}/warehouses`);
        setWarehouses(res.data);
        setFilteredWarehouses(res.data);
      } catch (err) {
        console.error('Error fetching warehouses:', err);
      }
    };
    fetchWarehouses();
  }, []);

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (!query) {
      setFilteredWarehouses(warehouses);
      return;
    }

    const filtered = warehouses.filter(w => 
      w.district.toLowerCase().includes(query.toLowerCase()) ||
      w.city.toLowerCase().includes(query.toLowerCase()) ||
      w.region.toLowerCase().includes(query.toLowerCase()) ||
      w.covered_area.some(area => area.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredWarehouses(filtered);
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          <img src={logo} alt="AdAura Logo" />
          <span className="gradient-text">ADAURA</span>
        </Link>
        <ul className="nav-links">
          <li><Link to="/" className="nav-link">Home</Link></li>
          <li><Link to="/coverage" className="nav-link active">Coverage Area</Link></li>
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
        </ul>
      </nav>

      {/* Coverage Main Content */}
      <div style={{ flexGrow: 1, padding: '60px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 className="gradient-text" style={{ fontSize: '2.8rem', fontWeight: 800, marginBottom: '16px' }}>
            Our Coverage Areas
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto 30px' }}>
            Check if we support door-to-door delivery in your area. We serve all major districts and regions.
          </p>

          {/* Search bar */}
          <div style={{ position: 'relative', maxWidth: '500px', margin: '0 auto' }}>
            <span style={{ position: 'absolute', left: '16px', top: '14px', color: 'var(--text-muted)' }}>
              <Search size={20} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search by District, City, or Covered Area (e.g. Uttara)..."
              value={searchQuery}
              onChange={handleSearch}
              style={{ paddingLeft: '48px', fontSize: '1.05rem', borderRadius: '12px' }}
            />
          </div>
        </div>

        {/* Counter and Results info */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid var(--border-glass)' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Showing <strong>{filteredWarehouses.length}</strong> service hubs
          </span>
          <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.95rem', fontWeight: 500 }}>
            <CheckCircle size={16} /> Standard 24–72 Hour Logistics Active
          </span>
        </div>

        {/* Grid of covered warehouses */}
        {filteredWarehouses.length === 0 ? (
          <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <h3>No coverage area found matching your search.</h3>
            <p style={{ marginTop: '10px' }}>Try searching with another keyword like "Dhaka", "Mirpur" or "Sylhet".</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '24px' }}>
            {filteredWarehouses.map((w, idx) => (
              <div key={idx} className="glass-card" style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>{w.city}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} /> {w.district}, {w.region} Division
                    </p>
                  </div>
                  <span className="badge badge-ready-for-delivery" style={{ fontSize: '0.7rem' }}>
                    Active Hub
                  </span>
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '14px' }}>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Covered Neighborhoods
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {w.covered_area.map((area, aIdx) => (
                      <span
                        key={aIdx}
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid var(--border-glass)',
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          color: '#fff'
                        }}
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Simulated hub performance details */}
                <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(0,0,0,0.15)', padding: '8px 12px', borderRadius: '8px' }}>
                  <span>Lat: {w.latitude} | Lng: {w.longitude}</span>
                  <a href={w.flowchart || '#'} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '2px' }}>
                    View Flowchart <ChevronRight size={10} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="footer">
        <div>© {new Date().getFullYear()} AdAura Nextgen Agency. Standard Courier Delivery Nationwide.</div>
      </footer>
    </div>
  );
}

export default Coverage;
