// sodp_frontend/src/components/Footer.js
import React from 'react';
import './Footer.css';
import { Link } from 'react-router-dom';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { faFacebookF, faTwitter, faLinkedinIn, faInstagram } from '@fortawesome/free-brands-svg-icons';


function Footer() {
  const currentYear = new Date().getFullYear();

  const socialIconStyles = {
    fontSize: '1.5rem',
    marginRight: '1rem',
    transition: 'color 0.3s ease',
  };

  const socialLinkColors = {
    facebook: '#1877F2',
    twitter: '#1DA1F2',
    linkedin: '#0A66C2',
    instagram: 'linear-gradient(45deg, #833AB4, #FCAF45)',
  };

  return (
    <footer className="footer" style={{ backgroundColor: '#FFFFFF', color: '#333333' }}>
      <div className="footer-content">
        <div className="footer-section about">
          <h3 style={{ color: '#008000' }}>SODP-NCSC</h3>
          <p style={{ color: '#666666' }}>
            Promoting native crop seed diversity through semantic web technologies.
          </p>
          <div className="contact-info">
            <span style={{ color: '#666666' }}><FontAwesomeIcon icon={faMapMarkerAlt} style={{ color: '#008000' }} /> Addis Ababa, Ethiopia</span>
            <span style={{ color: '#666666' }}><FontAwesomeIcon icon={faEnvelope} style={{ color: '#008000' }} /> info@sodp-ncsc.org</span>
          </div>
        </div>

        <div className="footer-section links">
          <h3 style={{ color: '#008000' }}>Quick Links</h3>
          <ul>
            <li><Link to="/" style={{ color: '#666666' }}>Home</Link></li>
            <li><Link to="/browse" style={{ color: '#666666' }}>Browse Ontology</Link></li>
            <li><Link to="/recommender" style={{ color: '#666666' }}>Recommender</Link></li>
            <li><Link to="/statistics" style={{ color: '#666666' }}>Statistics</Link></li>
            <li><Link to="/login_register" style={{ color: '#666666' }}>Login / Register</Link></li>
          </ul>
        </div>

        <div className="footer-section social">
          <h3 style={{ color: '#008000' }}>Follow Us</h3>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faFacebookF} style={{ ...socialIconStyles, color: socialLinkColors.facebook }} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faTwitter} style={{ ...socialIconStyles, color: socialLinkColors.twitter }} />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon icon={faLinkedinIn} style={{ ...socialIconStyles, color: socialLinkColors.linkedin }} />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <FontAwesomeIcon 
                icon={faInstagram} 
                style={{
                  ...socialIconStyles,
                  background: socialLinkColors.instagram,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  textFillColor: 'transparent',
                }}
              />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p style={{ color: '#444444' }}>&copy; {currentYear} SODP-NCSC. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;