import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Navbar.css';

const Navbar = () => {
    const { isAuthenticated, user, logoutUser } = useAuth();
    const location = useLocation();
    
    return (
        <nav className="navbar">
            <div className="navbar-logo">
                <Link to="/">NCSC</Link>
            </div>
            
            <div className="navbar-links">
                {/* These links are now always visible for all users */}
                <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
                <Link to="/ontology-explorer" className={`nav-link ${location.pathname === '/ontology-explorer' ? 'active' : ''}`}>Ontology Explorer</Link>
                <Link to="/search" className={`nav-link ${location.pathname === '/search' ? 'active' : ''}`}>Search</Link>
                
                {/* These links are only for authenticated users */}
                {isAuthenticated && (
                    <>
                        <Link to="/recommender" className={`nav-link ${location.pathname === '/recommender' ? 'active' : ''}`}>Recommender</Link>
                        <Link to="/annotate" className={`nav-link ${location.pathname === '/annotate' ? 'active' : ''}`}>Annotator</Link>
                        <Link to="/statistics" className={`nav-link ${location.pathname === '/statistics' ? 'active' : ''}`}>Statistics</Link>
                    </>
                )}
            </div>
            
            <div className="navbar-auth">
                {isAuthenticated ? (
                    <>
                        <span className="welcome-message">Welcome, {user?.username}</span>
                        <button className="logout-button" onClick={logoutUser}>Logout</button>
                    </>
                ) : (
                    <Link to="/login-register" className="nav-link login-link">Login/Register</Link>
                )}
            </div>
        </nav>
    );
};

export default Navbar;