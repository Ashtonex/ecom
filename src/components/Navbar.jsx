import React, { useState } from 'react';

const Navbar = ({ setView }) => {
  const [activeView, setActiveView] = useState('home');

  const handleNavClick = (view) => {
    setActiveView(view);
    setView(view);
  };

  const navbarStyle = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '1.25rem 2.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
    position: 'relative',
    overflow: 'hidden'
  };

  const brandStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    cursor: 'pointer',
    transition: 'transform 0.3s ease',
    zIndex: 1
  };

  const brandIconStyle = {
    fontSize: '2rem',
    filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
  };

  const brandTextStyle = {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#ffffff',
    letterSpacing: '-0.5px',
    textShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
  };

  const navLinksStyle = {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    zIndex: 1
  };

  const getButtonStyle = (view) => ({
    background: activeView === view 
      ? 'rgba(255, 255, 255, 0.3)' 
      : 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    color: '#ffffff',
    border: `1px solid ${activeView === view 
      ? 'rgba(255, 255, 255, 0.5)' 
      : 'rgba(255, 255, 255, 0.2)'}`,
    padding: '0.625rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 500,
    transition: 'all 0.3s ease',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: activeView === view ? '0 2px 8px rgba(0, 0, 0, 0.1)' : 'none'
  });

  const handleBrandClick = () => {
    handleNavClick('home');
  };

  const handleMouseEnter = (e) => {
    e.target.style.background = 'rgba(255, 255, 255, 0.25)';
    e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)';
    e.target.style.transform = 'translateY(-2px)';
    e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
  };

  const handleMouseLeave = (e, view) => {
    const isActive = activeView === view;
    e.target.style.background = isActive 
      ? 'rgba(255, 255, 255, 0.3)' 
      : 'rgba(255, 255, 255, 0.15)';
    e.target.style.borderColor = isActive 
      ? 'rgba(255, 255, 255, 0.5)' 
      : 'rgba(255, 255, 255, 0.2)';
    e.target.style.transform = 'translateY(0)';
    e.target.style.boxShadow = isActive ? '0 2px 8px rgba(0, 0, 0, 0.1)' : 'none';
  };

  const handleBrandHover = (e) => {
    e.currentTarget.style.transform = 'scale(1.05)';
  };

  const handleBrandLeave = (e) => {
    e.currentTarget.style.transform = 'scale(1)';
  };

  return (
    <nav style={navbarStyle}>
      <div 
        style={brandStyle}
        onClick={handleBrandClick}
        onMouseEnter={handleBrandHover}
        onMouseLeave={handleBrandLeave}
      >
        <span style={brandIconStyle}>🛍️</span>
        <h2 style={brandTextStyle}>Ecomstore</h2>
      </div>
      <div style={navLinksStyle}>
        <button
          style={getButtonStyle('home')}
          onClick={() => handleNavClick('home')}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={(e) => handleMouseLeave(e, 'home')}
        >
          Store
        </button>
        <button
          style={getButtonStyle('about')}
          onClick={() => handleNavClick('about')}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={(e) => handleMouseLeave(e, 'about')}
        >
          About
        </button>
        <button
          style={getButtonStyle('contact')}
          onClick={() => handleNavClick('contact')}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={(e) => handleMouseLeave(e, 'contact')}
        >
          Contact
        </button>
        <button
          style={getButtonStyle('admin')}
          onClick={() => handleNavClick('admin')}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={(e) => handleMouseLeave(e, 'admin')}
        >
          Admin
        </button>
      </div>
    </nav>
  );
};

export default Navbar;