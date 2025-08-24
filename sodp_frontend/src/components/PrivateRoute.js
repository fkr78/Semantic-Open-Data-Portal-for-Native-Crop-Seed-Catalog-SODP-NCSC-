// sodp_frontend/src/components/PrivateRoute.js
  import React from 'react';
  import { Navigate } from 'react-router-dom';
  import { AuthContext } from '../contexts/AuthContext'; // Import your AuthContext
  import { useContext } from 'react';

  const PrivateRoute = ({ children }) => {
      const { user, loading } = useContext(AuthContext); // Use user and loading from AuthContext

      if (loading) {
          return <div>Loading authentication...</div>; // Show a loading indicator while checking auth
      }

      if (!user) { // If user is not logged in
          return <Navigate to="/login" replace />; // Redirect to login
      }

      return children; // If user is logged in, render the children (protected component)
  };

  export default PrivateRoute;