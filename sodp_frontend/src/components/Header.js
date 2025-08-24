// sodp_frontend/src/components/Header.js
import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import './Header.css'; // Assuming you have a Header.css

const Header = () => {
  return (
    <header className="main-header">
      <div className="logo">
        <Link to="/">SODP-NCSC</Link>
      </div>
      <nav className="main-nav">
        <ul>
          <li><NavLink to="/" className={({ isActive }) => isActive ? 'active-link' : ''}>Home</NavLink></li>
          <li><NavLink to="/search" className={({ isActive }) => isActive ? 'active-link' : ''}>Search</NavLink></li>
          <li><NavLink to="/browse" className={({ isActive }) => isActive ? 'active-link' : ''}>Browse</NavLink></li>
          <li><NavLink to="/recommender" className={({ isActive }) => isActive ? 'active-link' : ''}>Recommender</NavLink></li>
          <li><NavLink to="/annotator" className={({ isActive }) => isActive ? 'active-link' : ''}>Annotator</NavLink></li>
          <li><NavLink to="/upload" className={({ isActive }) => isActive ? 'active-link' : ''}>Upload</NavLink></li>
          <li><NavLink to="/statistics" className={({ isActive }) => isActive ? 'active-link' : ''}>Statistics</NavLink></li>
        </ul>
      </nav>
      <div className="auth-links">
        {/* You'll replace this with conditional rendering for login/logout/user dashboard */}
        <Link to="/login" className="login-button">Login / Register</Link>
      </div>
    </header>
  );
};

export default Header;