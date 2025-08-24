import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import '../styles/Annotator.css'; 

function Annotator() {
    const API_BASE_URL = process.env.REACT_APP_DJANGO_API_BASE_URL || 'http://127.0.0.1:8000/api';

    const [annotationMethod, setAnnotationMethod] = useState('manual');
    const [fileUploadType, setFileUploadType] = useState('rdf_turtle');

    // State for file upload form
    const [selectedFile, setSelectedFile] = useState(null);

    // State for manual annotation form
    const [individualUri, setIndividualUri] = useState('');
    const [newIndividualCommonName, setNewIndividualCommonName] = useState('');
    const [propertyName, setPropertyName] = useState('');
    const [propertyValue, setPropertyValue] = useState('');
    const [isLiteral, setIsLiteral] = useState(true);

    // State for user feedback (messages, loading)
    const [message, setMessage] = useState(null);
    const [messageType, setMessageType] = useState('');
    const [loading, setLoading] = useState(false);

    // --- State for Annotation Dashboard ---
    const [annotationCount, setAnnotationCount] = useState(0);
    const [recentAnnotations, setRecentAnnotations] = useState([]);
    const [annotationDashboardError, setAnnotationDashboardError] = useState(null);

    // --- State for Upload Dashboard (NEW) ---
    const [uploadCount, setUploadCount] = useState(0);
    const [recentUploads, setRecentUploads] = useState([]);
    const [uploadDashboardError, setUploadDashboardError] = useState(null);

    // --- Authentication Helper ---
    const getAuthHeaders = useCallback(() => {
        const token = localStorage.getItem('access_token');
        return token ? { Authorization: `Bearer ${token}` } : {};
    }, []);

    // --- Reset Form/Messages ---
    const resetFormAndMessage = useCallback(() => {
        setMessage(null);
        setMessageType('');
        setIndividualUri('');
        setNewIndividualCommonName('');
        setPropertyName('');
        setPropertyValue('');
        setIsLiteral(true);
        setSelectedFile(null);
        const fileInput = document.getElementById('annotationFile');
        if (fileInput) fileInput.value = '';
    }, []);

    // --- Handle File Selection ---
    const handleFileChange = (event) => {
        setSelectedFile(event.target.files[0]);
    };

    // --- Handle File Upload Submission ---
    const handleFileUploadSubmit = async (event) => {
        event.preventDefault();
        resetFormAndMessage();
        setLoading(true);

        if (!selectedFile) {
            setMessage("Please select a file to upload.");
            setMessageType('error');
            setLoading(false);
            return;
        }

        const formData = new FormData();
        formData.append('file', selectedFile);

        let backendFormat = '';
        if (fileUploadType === 'rdf_turtle') backendFormat = 'turtle';
        else if (fileUploadType === 'rdf_xml') backendFormat = 'xml';
        else if (fileUploadType === 'csv') backendFormat = 'csv';

        formData.append('format', backendFormat);

        try {
            const response = await axios.post(`${API_BASE_URL}/annotator/upload_data/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    ...getAuthHeaders(),
                },
            });

            // Pop up successful upload message
            setMessage(response.data.message || 'File uploaded successfully.');
            setMessageType('success');
            
            resetFormAndMessage();
            fetchAnnotationDashboardData(); // Refresh annotation dashboard
            fetchUploadDashboardData();    // Refresh upload dashboard
        } catch (err) {
            console.error("Error uploading file:", err.response ? err.response.data : err);
            const errorMsg = err.response && err.response.data && (err.response.data.error || err.response.data.detail)
                             ? (err.response.data.error || err.response.data.detail)
                             : 'Failed to upload file. Please check server logs and file format.';
            setMessage(`Upload Failed: ${errorMsg}`);
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    // --- Handle Manual Annotation Submission ---
    const handleManualAnnotationSubmit = async (event) => {
        event.preventDefault();
        resetFormAndMessage();
        setLoading(true);

        const payload = {
            individual_uri: individualUri.trim(),
            new_individual_common_name: newIndividualCommonName.trim(),
            property_name: propertyName.trim(),
            property_value: propertyValue.trim(),
            is_literal: isLiteral,
        };

        if (!payload.individual_uri && !payload.new_individual_common_name) {
            setMessage("Please provide an Individual URI or a Common Name for a new individual.");
            setMessageType('error');
            setLoading(false);
            return;
        }
        if (!payload.property_name || !payload.property_value) {
            setMessage("Please fill in both Property Name and Property Value.");
            setMessageType('error');
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(`${API_BASE_URL}/annotator/manual_annotate/`, payload, {
                headers: getAuthHeaders(),
            });

            // Pop up successful annotation message
            setMessage(response.data.message || 'Annotation submitted successfully.');
            setMessageType('success');
            
            resetFormAndMessage();
            fetchAnnotationDashboardData(); // Refresh annotation dashboard
        } catch (err) {
            console.error("Error submitting manual annotation:", err.response ? err.response.data : err);
            const errorMsg = err.response && err.response.data && (err.response.data.error || err.response.data.detail)
                             ? (err.response.data.error || err.response.data.detail)
                             : 'Failed to submit annotation. Please check server logs.';
            setMessage(`Annotation Failed: ${errorMsg}`);
            setMessageType('error');
        } finally {
            setLoading(false);
        }
    };

    // --- Function to fetch annotation dashboard data ---
    const fetchAnnotationDashboardData = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/annotator/dashboard/`, {
                headers: getAuthHeaders(),
            });
            setAnnotationCount(response.data.total_count || 0);
            setRecentAnnotations(response.data.recent_annotations || []);
            setAnnotationDashboardError(null);
        } catch (err) {
            console.error("Failed to fetch annotation dashboard data:", err);
            setAnnotationDashboardError("Failed to load annotation dashboard data. Please check your network connection.");
        }
    }, [API_BASE_URL, getAuthHeaders]);

    // --- Function to fetch upload dashboard data (NEW) ---
    const fetchUploadDashboardData = useCallback(async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/annotator/upload_dashboard/`, {
                headers: getAuthHeaders(),
            });
            setUploadCount(response.data.total_uploads || 0);
            setRecentUploads(response.data.recent_uploads || []);
            setUploadDashboardError(null);
        } catch (err) {
            console.error("Failed to fetch upload dashboard data:", err);
            setUploadDashboardError("Failed to load upload dashboard data. Please check your network connection.");
        }
    }, [API_BASE_URL, getAuthHeaders]);


    // --- Fetch dashboard data on component load ---
    useEffect(() => {
        fetchAnnotationDashboardData();
        fetchUploadDashboardData();
    }, [fetchAnnotationDashboardData, fetchUploadDashboardData]);

    return (
        <div className="annotator-page-container">
            <h1 className="annotator-title">Contribute to the Ontology (Annotator)</h1>
            <p className="annotator-description">
                Help us enrich the Native Crop Seed Catalog by annotating new data.
                You can upload data in various standard formats or add individual properties manually.
            </p>

            <div className="annotation-method-selector card">
                <h3>Choose Contribution Method:</h3>
                <div className="method-buttons">
                    <button
                        type="button"
                        className={`method-button ${annotationMethod === 'manual' ? 'active' : ''}`}
                        onClick={() => { setAnnotationMethod('manual'); resetFormAndMessage(); }}
                    >
                        Manual Entry (Add/Edit Property)
                    </button>
                    <button
                        type="button"
                        className={`method-button ${annotationMethod === 'file_upload' ? 'active' : ''}`}
                        onClick={() => { setAnnotationMethod('file_upload'); resetFormAndMessage(); }}
                    >
                        Upload Data File (CSV, RDF)
                    </button>
                </div>
            </div>

            {/* --- Pop-up Message Section --- */}
            {message && (
                <div className={`notification ${messageType}`}>
                    <div className="notification-content">
                        {messageType === 'success' ? (
                            <h4 className="notification-title">Success!</h4>
                        ) : (
                            <h4 className="notification-title">Error!</h4>
                        )}
                        <p>{message}</p>
                    </div>
                </div>
            )}

            {loading && <div className="loading-indicator">Processing data...</div>}

            {/* --- Manual Annotation Form --- */}
            {annotationMethod === 'manual' && (
                <form onSubmit={handleManualAnnotationSubmit} className="manual-annotation-form card">
                    <h3>Manual Annotation: Add/Edit Property</h3>
                    <p className="form-description">
                        Add a new individual or append a property to an existing one.
                        Provide either an existing Individual URI or a Common Name for a *new* individual.
                    </p>

                    <div className="form-group">
                        <label htmlFor="individualUri">Individual URI (Existing):</label>
                        <input
                            type="text"
                            id="individualUri"
                            placeholder="e.g., http://example.org/ncso#MilletVarietyX"
                            value={individualUri}
                            onChange={(e) => setIndividualUri(e.target.value)}
                            className="form-control"
                        />
                        <small>Leave blank if creating a *new* individual with a common name.</small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="newIndividualCommonName">Common Name (For New Individual):</label>
                        <input
                            type="text"
                            id="newIndividualCommonName"
                            placeholder="e.g., Ethiopian Sorghum Variety"
                            value={newIndividualCommonName}
                            onChange={(e) => setNewIndividualCommonName(e.target.value)}
                            className="form-control"
                        />
                        <small>Required if "Individual URI" is empty. A new URI will be generated.</small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="propertyName">Property Name (Predicate):</label>
                        <input
                            type="text"
                            id="propertyName"
                            placeholder="e.g., commonName, hasYield, grownIn"
                            value={propertyName}
                            onChange={(e) => setPropertyName(e.target.value)}
                            className="form-control"
                        />
                        <small>Use full property URI or short form (e.g., ncso:commonName or commonName).</small>
                    </div>

                    <div className="form-group">
                        <label htmlFor="propertyValue">Property Value (Object):</label>
                        <input
                            type="text"
                            id="propertyValue"
                            placeholder="e.g., 'Teff', '150kg/ha', 'http://example.org/ncso#Ethiopia'"
                            value={propertyValue}
                            onChange={(e) => setPropertyValue(e.target.value)}
                            className="form-control"
                        />
                    </div>

                    <div className="form-group form-group-checkbox">
                        <input
                            type="checkbox"
                            id="isLiteral"
                            checked={isLiteral}
                            onChange={(e) => setIsLiteral(e.target.checked)}
                        />
                        <label htmlFor="isLiteral">Is Value a Literal (text/number) or an IRI (resource)?</label>
                        <small>Check for text/numbers. Uncheck for links to other resources (e'g., a country URI).</small>
                    </div>

                    <button type="submit" className="submit-annotation-button" disabled={loading}>
                        {loading ? 'Submitting...' : 'Submit Annotation'}
                    </button>
                </form>
            )}

            {/* --- File Upload Form --- */}
            {annotationMethod === 'file_upload' && (
                <form onSubmit={handleFileUploadSubmit} className="file-upload-form card">
                    <h3>Bulk Data Upload</h3>
                    <p className="form-description">
                        Upload your data in CSV, RDF/XML, or Turtle format for bulk ingestion into the ontology.
                    </p>

                    <div className="form-group">
                        <label htmlFor="fileUploadType">Select File Type and Format:</label>
                        <select
                            id="fileUploadType"
                            value={fileUploadType}
                            onChange={(e) => { setFileUploadType(e.target.value); setSelectedFile(null); }}
                            className="form-control"
                        >
                            <option value="rdf_turtle">RDF - Turtle (.ttl)</option>
                            <option value="rdf_xml">RDF - RDF/XML (.rdf, .owl)</option>
                            <option value="csv">CSV (.csv)</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="annotationFile">Select File to Upload:</label>
                        <input
                            type="file"
                            id="annotationFile"
                            onChange={handleFileChange}
                            className="form-control-file"
                            accept={
                                fileUploadType === 'csv' ? '.csv' :
                                fileUploadType === 'rdf_turtle' ? '.ttl' :
                                fileUploadType === 'rdf_xml' ? '.rdf,.owl,.xml' : ''
                            }
                        />
                        <small>
                            Ensure your {fileUploadType.replace('_', '/').toUpperCase()} file is correctly formatted
                            and adheres to the ontology structure for best results.
                            For CSV, ensure column headers are mappable to ontology properties.
                        </small>
                    </div>

                    <button type="submit" className="submit-annotation-button" disabled={loading || !selectedFile}>
                        {loading ? 'Uploading...' : 'Upload File'}
                    </button>
                </form>
            )}

            {/* --- Upload Activity Dashboard (NEW) --- */}
            {annotationMethod === 'file_upload' && (
                <div className="upload-dashboard card">
                    <h3>Your Upload Activity</h3>
                    {uploadDashboardError ? (
                        <p className="error-message">{uploadDashboardError}</p>
                    ) : (
                        <>
                            <div className="dashboard-metrics">
                                <div className="metric-box">
                                    <h4>Total Uploads</h4>
                                    <p className="metric-value">{uploadCount}</p>
                                </div>
                            </div>
                            
                            <h4>Recent Uploads</h4>
                            {recentUploads.length > 0 ? (
                                <ul className="recent-annotations-list">
                                    {recentUploads.map((item, index) => (
                                        <li key={index} className="recent-upload-item">
                                            <span className="recent-upload-filename">{item.filename}</span>
                                            <span className="recent-upload-date">{item.uploaded_at}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p>You have not uploaded any files yet.</p>
                            )}
                        </>
                    )}
                </div>
            )}

            {/* --- Annotation Activity Dashboard --- */}
            {annotationMethod === 'manual' && (
                <div className="annotation-dashboard card">
                    <h3>Your Annotation Activity</h3>
                    {annotationDashboardError ? (
                        <p className="error-message">{annotationDashboardError}</p>
                    ) : (
                        <>
                            <div className="dashboard-metrics">
                                <div className="metric-box">
                                    <h4>Total Annotations</h4>
                                    <p className="metric-value">{annotationCount}</p>
                                </div>
                            </div>
                            
                            <h4>Recent Contributions</h4>
                            {recentAnnotations.length > 0 ? (
                                <ul className="recent-annotations-list">
                                    {recentAnnotations.map((item, index) => (
                                        <li key={index} className="recent-annotation-item">
                                            <span className="recent-annotation-uri">{item.individual_uri || item.new_individual_common_name}</span>
                                            <span className="recent-annotation-property">{item.property_name}</span>
                                            <span className="recent-annotation-value">{item.property_value}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p>You have not made any annotations yet.</p>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default Annotator;