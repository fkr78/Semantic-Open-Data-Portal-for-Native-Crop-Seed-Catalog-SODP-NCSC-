import React from 'react';
// This import line below for CSS is optional. Add it only if you create AdminPanel.css later in src/pages/styles/
// import './styles/AdminPanel.css'; // Assuming styles are in src/pages/styles/

function AdminPanel() {
  return (
    <div style={{ padding: '20px', textAlign: 'center', minHeight: '80vh' }}>
      <h1>Admin Panel</h1>
      <p>This page will be used for administrative functionalities.</p>
    </div>
  );
}

export default AdminPanel;