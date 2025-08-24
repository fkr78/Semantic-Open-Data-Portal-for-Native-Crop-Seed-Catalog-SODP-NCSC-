// Sodp_Project/sodp_frontend/src/components/OntologyClasses.js
import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Using axios for consistency

function OntologyClasses() {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // IMPORTANT: Make sure this base URL matches your Django backend
    const API_BASE_URL = 'http://127.0.0.1:8000/api'; 

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                // This endpoint should return a list of ontology class names/labels
                const response = await axios.get(`${API_BASE_URL}/browse/classes/`); 
                setClasses(response.data); // Assuming response.data is an array of strings or objects like { label: 'Crop' }
            } catch (err) {
                console.error("Error fetching ontology classes:", err);
                setError(err.message || "Failed to load ontology classes.");
            } finally {
                setLoading(false);
            }
        };

        fetchClasses();
    }, []);

    if (loading) return <div>Loading classes...</div>;
    if (error) return <div className="error-message">Error: {error}</div>;

    if (classes.length === 0) return <div className="no-data-message">No classes found.</div>;

    return (
        <div className="ontology-classes">
            <ul>
                {classes.map((cls, index) => (
                    // Assuming cls is a string like "Crop" or an object with a 'label' property
                    <li key={index}>{typeof cls === 'string' ? cls : cls.label}</li> 
                ))}
            </ul>
        </div>
    );
}

export default OntologyClasses;