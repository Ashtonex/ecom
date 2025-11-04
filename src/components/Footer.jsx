import React from 'react';

const Footer = () => {
  const footerStyle = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '3rem 2.5rem 2rem',
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.1)'
  };

  const shimmerStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)',
    transform: 'translateX(-100%)',
    animation: 'shimmer 4s infinite'
  };

  const contentStyle = {
    position: 'relative',
    zIndex: 1
  };

  const brandStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem',
    marginBottom: '1.5rem'
  };

  const brandIconStyle = {
    fontSize: '2.5rem',
    filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
  };

  const brandTextStyle = {
    margin: 0,
    fontSize: '1.75rem',
    fontWeight: 700,
    color: '#ffffff',
    letterSpacing: '-0.5px',
    textShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
  };

  const linksContainerStyle = {
    display: 'flex',
    justifyContent: 'center',
    gap: '2rem',
    marginBottom: '2rem',
    flexWrap: 'wrap'
  };

  const linkStyle = {
    color: 'rgba(255, 255, 255, 0.9)',
    textDecoration: 'none',
    fontSize: '1rem',
    fontWeight: 500,
    transition: 'all 0.3s ease',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  };

  const dividerStyle = {
    width: '100px',
    height: '2px',
    background: 'rgba(255, 255, 255, 0.3)',
    margin: '1.5rem auto',
    borderRadius: '1px'
  };

  const copyrightStyle = {
    margin: 0,
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '0.95rem',
    fontWeight: 400,
    textShadow: '0 1px 4px rgba(0, 0, 0, 0.1)'
  };

  const socialLinksStyle = {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    marginBottom: '1.5rem'
  };

  const socialLinkStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    color: '#ffffff',
    textDecoration: 'none',
    fontSize: '1.2rem',
    transition: 'all 0.3s ease'
  };

  const handleLinkHover = (e) => {
    e.target.style.background = 'rgba(255, 255, 255, 0.25)';
    e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)';
    e.target.style.transform = 'translateY(-2px)';
    e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
  };

  const handleLinkLeave = (e) => {
    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
    e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
    e.target.style.transform = 'translateY(0)';
    e.target.style.boxShadow = 'none';
  };

  const handleSocialHover = (e) => {
    e.target.style.background = 'rgba(255, 255, 255, 0.25)';
    e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)';
    e.target.style.transform = 'translateY(-2px) scale(1.1)';
    e.target.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
  };

  const handleSocialLeave = (e) => {
    e.target.style.background = 'rgba(255, 255, 255, 0.15)';
    e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)';
    e.target.style.transform = 'translateY(0) scale(1)';
    e.target.style.boxShadow = 'none';
  };

  return (
    <>
      <style>
        {`
          @keyframes shimmer {
            100% {
              transform: translateX(100%);
            }
          }
          
          @media (max-width: 768px) {
            .footer-links {
              flex-direction: column;
              gap: 1rem;
            }
            
            .footer-brand {
              flex-direction: column;
              gap: 0.5rem;
            }
            
            .footer-brand h2 {
              font-size: 1.5rem;
            }
          }
        `}
      </style>
      <footer style={footerStyle}>
        <div style={shimmerStyle}></div>
        <div style={contentStyle}>
          <div style={brandStyle} className="footer-brand">
            <span style={brandIconStyle}>🛍️</span>
            <h2 style={brandTextStyle}>Ecomstore</h2>
          </div>
          
          <div style={linksContainerStyle} className="footer-links">
            <a 
              href="#privacy" 
              style={linkStyle}
              onMouseEnter={handleLinkHover}
              onMouseLeave={handleLinkLeave}
            >
              Privacy Policy
            </a>
            <a 
              href="#terms" 
              style={linkStyle}
              onMouseEnter={handleLinkHover}
              onMouseLeave={handleLinkLeave}
            >
              Terms of Service
            </a>
            <a 
              href="#support" 
              style={linkStyle}
              onMouseEnter={handleLinkHover}
              onMouseLeave={handleLinkLeave}
            >
              Support
            </a>
            <a 
              href="#contact" 
              style={linkStyle}
              onMouseEnter={handleLinkHover}
              onMouseLeave={handleLinkLeave}
            >
              Contact Us
            </a>
          </div>

          <div style={socialLinksStyle}>
            <a 
              href="#facebook" 
              style={socialLinkStyle}
              onMouseEnter={handleSocialHover}
              onMouseLeave={handleSocialLeave}
              aria-label="Facebook"
            >
              📘
            </a>
            <a 
              href="#twitter" 
              style={socialLinkStyle}
              onMouseEnter={handleSocialHover}
              onMouseLeave={handleSocialLeave}
              aria-label="Twitter"
            >
              🐦
            </a>
            <a 
              href="#instagram" 
              style={socialLinkStyle}
              onMouseEnter={handleSocialHover}
              onMouseLeave={handleSocialLeave}
              aria-label="Instagram"
            >
              📷
            </a>
            <a 
              href="#linkedin" 
              style={socialLinkStyle}
              onMouseEnter={handleSocialHover}
              onMouseLeave={handleSocialLeave}
              aria-label="LinkedIn"
            >
              💼
            </a>
          </div>

          <div style={dividerStyle}></div>
          
          <p style={copyrightStyle}>
            © 2025 Ecomstore. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
};

export default Footer;