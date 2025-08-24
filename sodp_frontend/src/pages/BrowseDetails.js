import React from 'react';
import { useParams } from 'react-router-dom';
// This import line below for CSS is optional. Add it only if you create BrowseDetails.css later in src/pages/styles/
// import './styles/BrowseDetails.css'; // Assuming styles are in src/pages/styles/

function BrowseDetails() {
  const { uri } = useParams(); // This hook gets the 'uri' from the URL parameter
  return (
    <div style={{ padding: '20px', textAlign: 'center', minHeight: '80vh' }}>
      <h1>Browse Details</h1>
      <p>Displaying details for the item with URI:</p>
      <p><strong>{decodeURIComponent(uri || 'N/A')}</strong></p>
      {/* You will add logic here to fetch and display actual data based on the URI */}
    </div>
  );
}

export default BrowseDetails;