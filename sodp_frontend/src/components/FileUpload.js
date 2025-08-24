// src/components/FileUpload.js
import React, { useState } from 'react';
import axios from 'axios';

function FileUpload() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
    setMessage('');
    setError('');
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile); // 'file' matches the field name in your Django model

    try {
      // Adjust URL if your main Django urls.py prefix changes
      const response = await axios.post('http://127.0.0.1:8000/api/seed/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data', // Important for file uploads
          // If you implement authentication, add 'Authorization': `Token YOUR_AUTH_TOKEN` here
        },
      });
      setMessage(response.data.message);
      setError('');
      setSelectedFile(null); // Clear selected file
    } catch (err) {
      console.error("File upload error:", err.response ? err.response.data : err);
      setError(err.response ? err.response.data.message || 'Upload failed.' : 'Network error.');
      setMessage('');
    }
  };

  return (
    <div>
      <h2>Upload Ontology/Data File</h2>
      <input type="file" onChange={handleFileChange} />
      <button onClick={handleUpload} disabled={!selectedFile}>Upload</button>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  );
}

export default FileUpload;