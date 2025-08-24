import React, { useState, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext'; // <--- CHANGED: Named import
import { Link } from 'react-router-dom';
import './styles/Upload.css';

function Upload() {
    const { user, token } = useAuth(); // CORRECT: Use the custom hook here
    const [file, setFile] = useState(null);
    const [uploadType, setUploadType] = useState('excel'); // 'excel' (for CSV/XLSX) or 'rdf' (for TTL/XML/OWL)
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState(''); // 'success', 'error', 'info' (for progress)
    const [loading, setLoading] = useState(false); // New state for loading indicator

    // IMPORTANT: Ensure this API_BASE_URL matches your Django backend's running port and path
    const API_BASE_URL = process.env.REACT_APP_DJANGO_API_BASE_URL || 'http://127.0.0.1:8000/api';

    // Memoized callback for getting auth headers
    const getAuthHeaders = useCallback(() => {
        // Ensure token is used correctly for Authorization.
        // If your backend expects 'Bearer' token (JWT), it should be 'Bearer ${token}'
        // If it expects 'Token' for simple token auth, then 'Token ${token}' is correct.
        // Assuming your backend uses JWT based on AuthContext's access_token/Bearer, let's adjust this:
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    }, [token]);

    // Memoized callback to reset form and messages
    const resetFormAndMessage = useCallback(() => {
        setMessage('');
        setMessageType('');
        setFile(null);
        // Explicitly clear the file input element's value
        const fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.value = '';
    }, []);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setMessage(''); // Clear message when a new file is selected
        setMessageType('');
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setMessage(''); // Clear previous messages
        setMessageType(''); // Reset message type
        setLoading(true); // Start loading

        if (!user || !token) { // Ensure token is available, not just user object
            setMessage('Authentication error: You are not logged in or your session has expired. Please log in.');
            setMessageType('error');
            setLoading(false);
            return;
        }

        if (!file) {
            setMessage('Please select a file to upload.');
            setMessageType('error');
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_type', uploadType); // Matches the expected backend parameter ('excel' or 'rdf')

        try {
            const response = await axios.post(`${API_BASE_URL}/seed/upload/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...getAuthHeaders() // Merge authorization header
                },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setMessage(`Uploading: ${percentCompleted}%`);
                    setMessageType('info'); // Use 'info' for progress messages
                }
            });

            setMessage(response.data.message || 'File uploaded successfully!');
            setMessageType('success');
            resetFormAndMessage(); // Clear form and messages on success
        } catch (error) {
            console.error('Upload failed:', error.response?.data || error.message);
            // Extract a user-friendly error message from the backend response
            const errorMessage = error.response?.data?.detail ||
                                 error.response?.data?.error || // Assuming 'error' key might be used
                                 error.response?.data?.message ||
                                 error.message ||
                                 'Upload failed due to an unexpected error. Please try again.';
            setMessage(errorMessage);
            setMessageType('error');
        } finally {
            setLoading(false); // End loading
        }
    };

    // --- Access Denied View (when user is not logged in) ---
    if (!user) { // Note: 'user' from useAuth is now directly the user object, not AuthContext
        return (
            <div className="upload-page-container"> {/* Consistent container name */}
                <div className="no-access-card card"> {/* Use card styling */}
                    <h2 className="no-access-title">Access Denied</h2>
                    <p className="no-access-text">
                        You must be logged in to upload seed data.
                    </p>
                    <p className="no-access-action">
                        Please <Link to="/login-register" className="login-link">Log In or Register</Link> to proceed.
                    </p>
                </div>
            </div>
        );
    }

    // --- Main Upload Form View (when user is logged in) ---
    return (
        <div className="upload-page-container">
            <h1 className="upload-page-title">Bulk Data Upload</h1>
            <p className="upload-description">
                Upload Excel/CSV files for initial parsing into structured data, or RDF files (TTL/XML/OWL) for direct integration into the ontology.
            </p>
            <form onSubmit={handleUpload} className="upload-form card"> {/* Apply card style to form */}
                <h3>Upload Options</h3>
                <div className="form-group">
                    <label htmlFor="uploadType" className="form-label">Select Data Type:</label>
                    <select
                        id="uploadType"
                        value={uploadType}
                        onChange={(e) => {
                            setUploadType(e.target.value);
                            resetFormAndMessage(); // Clear messages and file input when type changes
                        }}
                        className="form-select"
                    >
                        <option value="excel">Excel/CSV (for initial parsing)</option>
                        <option value="rdf">RDF (TTL/XML, for direct ontology upload)</option>
                    </select>
                    <small className="form-help-text">
                        Choose 'Excel/CSV' for tabular data that needs mapping. Choose 'RDF' for pre-formatted semantic data.
                    </small>
                </div>
                <div className="form-group">
                    <label htmlFor="fileInput" className="form-label">Select File:</label>
                    <input
                        type="file"
                        id="fileInput"
                        onChange={handleFileChange}
                        className="form-input-file"
                        // Set accepted file types dynamically based on uploadType
                        accept={uploadType === 'excel' ? '.xls,.xlsx,.csv' : '.ttl,.rdf,.owl,.xml'}
                    />
                    <small className="form-help-text">
                        Supported formats: {uploadType === 'excel' ? 'Excel (.xls, .xlsx), CSV (.csv)' : 'RDF Turtle (.ttl), RDF/XML (.rdf, .owl, .xml)'}.
                    </small>
                </div>
                <button type="submit" className="button-primary upload-button" disabled={!file || loading}>
                    {loading ? 'Uploading...' : 'Upload Data'}
                </button>
            </form>

            {/* Display messages (success/error/uploading progress) */}
            {message && (
                <div className={`notification ${messageType}`}>
                    {message}
                </div>
            )}
        </div>
    );
}

export default Upload;