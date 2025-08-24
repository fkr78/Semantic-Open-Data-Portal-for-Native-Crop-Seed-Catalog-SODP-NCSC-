import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './styles/Browse.css'; 
function Browse() {
    const API_BASE_URL = process.env.REACT_APP_DJANGO_API_BASE_URL || 'http://127.0.0.1:8000/api';
    const { classUri, individualUri } = useParams(); // Get parameters from URL
    const navigate = useNavigate();

    const [classes, setClasses] = useState([]);
    const [individuals, setIndividuals] = useState([]);
    const [individualDetails, setIndividualDetails] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Effect to fetch top-level classes
    useEffect(() => {
        const fetchClasses = async () => {
            setLoading(true);
            setError(null);
            try {
                // Endpoint to get all top-level classes (e.g., direct subclasses of owl:Thing or specific base class)
                const response = await axios.get(`${API_BASE_URL}/browse/classes/`);
                setClasses(response.data);
            } catch (err) {
                console.error("Error fetching classes:", err);
                setError("Failed to load ontology classes. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        if (!classUri && !individualUri) { // Only fetch classes if no specific class/individual is selected
            fetchClasses();
        } else {
            // Reset state if navigating away from home browse to class/individual view
            setClasses([]);
            setLoading(false); // Stop loading indicator if not fetching classes
        }
    }, [classUri, individualUri, API_BASE_URL]);

    // Effect to fetch individuals for a selected class
    useEffect(() => {
        const fetchIndividuals = async () => {
            setLoading(true);
            setError(null);
            try {
                // Endpoint to get individuals for a specific class
                // Make sure your backend expects encoded URI for classUri
                const response = await axios.get(`${API_BASE_URL}/browse/individuals/${encodeURIComponent(classUri)}/`);
                setIndividuals(response.data);
            } catch (err) {
                console.error(`Error fetching individuals for class ${classUri}:`, err);
                setError(`Failed to load individuals for selected class. Please try again.`);
                setIndividuals([]); // Clear individuals on error
            } finally {
                setLoading(false);
            }
        };

        if (classUri && !individualUri) { // Only fetch individuals if classUri is present and no individualUri
            fetchIndividuals();
            setIndividualDetails(null); // Clear previous individual details
        } else {
            setIndividuals([]); // Clear individuals if not in class view
        }
    }, [classUri, individualUri, API_BASE_URL]);

    // Effect to fetch details for a selected individual
    useEffect(() => {
        const fetchIndividualDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                // Endpoint to get all properties of a specific individual
                // Make sure your backend expects encoded URI for individualUri
                const response = await axios.get(`${API_BASE_URL}/browse/details/${encodeURIComponent(individualUri)}/`);
                setIndividualDetails(response.data);
            } catch (err) {
                console.error(`Error fetching details for individual ${individualUri}:`, err);
                setError(`Failed to load details for selected individual. Please try again.`);
                setIndividualDetails(null); // Clear details on error
            } finally {
                setLoading(false);
            }
        };

        if (individualUri) { // Only fetch details if individualUri is present
            fetchIndividualDetails();
            setClasses([]); // Clear classes
            setIndividuals([]); // Clear individuals
        } else {
            setIndividualDetails(null); // Clear details if not in individual view
        }
    }, [individualUri, API_BASE_URL]);


    // Helper to get class name from URI for display
    const getClassNameFromUri = (uri) => {
        if (!uri) return "Unknown Class";
        // Simple heuristic: get last segment after / or #
        const parts = uri.split(/[\/#]/);
        return parts[parts.length - 1];
    };

    // Helper to get individual name from URI for display
    const getIndividualNameFromUri = (uri) => {
        if (!uri) return "Unknown Individual";
        const parts = uri.split(/[\/#]/);
        return parts[parts.length - 1];
    };


    const renderContent = () => {
        if (loading) return <div className="loading-indicator">Loading data...</div>;
        if (error) return <div className="error-message">{error}</div>;

        if (individualUri) {
            // Display Individual Details
            return (
                <div className="individual-details-view card">
                    <button onClick={() => navigate(-1)} className="back-button"><i className="fas fa-arrow-left"></i> Back to Individuals</button>
                    <h2>Details for: {individualDetails?.commonName || individualDetails?.label || getIndividualNameFromUri(individualUri)}</h2>
                    {individualDetails ? (
                        <div className="details-grid">
                            {Object.entries(individualDetails).map(([key, value]) => {
                                // Filter out specific keys like 'uri' if you display it separately
                                if (key === 'uri' || key === 'label' || key === 'commonName') return null;

                                // Format key for display
                                const displayKey = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());

                                // Handle array values (e.g., multiple types, multiple properties)
                                if (Array.isArray(value)) {
                                    return (
                                        <div className="detail-item" key={key}>
                                            <strong>{displayKey}:</strong>
                                            <ul>
                                                {value.map((item, idx) => (
                                                    <li key={idx}>
                                                        {item.startsWith('http') ? (
                                                            <a href={item} target="_blank" rel="noopener noreferrer">
                                                                {getIndividualNameFromUri(item)}
                                                            </a>
                                                        ) : item}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    );
                                }
                                // Handle URI values
                                else if (typeof value === 'string' && value.startsWith('http')) {
                                    return (
                                        <div className="detail-item" key={key}>
                                            <strong>{displayKey}:</strong>{" "}
                                            <a href={value} target="_blank" rel="noopener noreferrer">
                                                {getIndividualNameFromUri(value)}
                                            </a>
                                        </div>
                                    );
                                }
                                // Handle all other string values
                                else if (typeof value === 'string') {
                                    return (
                                        <div className="detail-item" key={key}>
                                            <strong>{displayKey}:</strong> {value}
                                        </div>
                                    );
                                }
                                // Handle other types (numbers, booleans)
                                else {
                                    return (
                                        <div className="detail-item" key={key}>
                                            <strong>{displayKey}:</strong> {String(value)}
                                        </div>
                                    );
                                }
                            })}
                            <div className="detail-item full-width">
                                <strong>URI:</strong> <small>{individualUri}</small>
                            </div>
                        </div>
                    ) : (
                        <p>No details found for this individual.</p>
                    )}
                </div>
            );
        } else if (classUri) {
            // Display Individuals for a Class
            return (
                <div className="individuals-list-view">
                    <button onClick={() => navigate('/browse')} className="back-button"><i className="fas fa-arrow-left"></i> Back to Classes</button>
                    <h2>Individuals in Class: {getClassNameFromUri(classUri)}</h2>
                    {individuals.length > 0 ? (
                        <div className="individuals-grid">
                            {individuals.map((individual) => (
                                <Link to={`/browse/details/${encodeURIComponent(individual.uri)}`} key={individual.uri} className="individual-card card">
                                    <h3>{individual.commonName || individual.label || getIndividualNameFromUri(individual.uri)}</h3>
                                    {individual.scientificName && <p><em>{individual.scientificName}</em></p>}
                                    {individual.description && <p>{individual.description.substring(0, 100)}...</p>}
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="no-results-message">No individuals found for this class.</div>
                    )}
                </div>
            );
        } else {
            // Display Top-Level Classes
            return (
                <div className="classes-list-view">
                    <h2>Explore Ontology Classes</h2>
                    {classes.length > 0 ? (
                        <div className="classes-grid">
                            {classes.map((ontClass) => (
                                <Link to={`/browse/${encodeURIComponent(ontClass.uri)}`} key={ontClass.uri} className="class-card card">
                                    <h3>{ontClass.label || getClassNameFromUri(ontClass.uri)}</h3>
                                    {ontClass.comment && <p>{ontClass.comment.substring(0, 100)}...</p>}
                                    {/* You could add a count of individuals here if your API provided it */}
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="no-results-message">No top-level classes found.</div>
                    )}
                </div>
            );
        }
    };

    return (
        <div className="browse-page-container">
            {renderContent()}
        </div>
    );
}

export default Browse;