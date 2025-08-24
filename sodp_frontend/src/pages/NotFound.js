// sodp_frontend/src/pages/NotFound.js
import React from 'react';
import { Link } from 'react-router-dom';
// In src/pages/NotFound.js
import './styles/NotFound.css'; // Correct
function NotFound() {
  return (
    <div className="not-found-page">
      <div className="not-found-container">
        <h1>404</h1>
        <h2>Page Not Found</h2>
        <p>The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.</p>
        <Link to="/" className="home-button">Go to Homepage</Link>
      </div>
    </div>
  );
}

export default NotFound;