import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import './styles/IndividualDetails.css'; // CORRECTED PATH: New CSS for this page

function IndividualDetails() {
    const { encodedIndividualUri } = useParams();
    const individualUri = decodeURIComponent(encodedIndividualUri); // Decode the URI
    const API_BASE_URL = 'http://127.0.0.1:8000/api';

    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await axios.get(`${API_BASE_URL}/browse/individual_details/${encodedIndividualUri}/`);
                setDetails(response.data);
            } catch (err) {
                console.error("Error fetching individual details:", err);
                setError(err.response?.data?.error || err.message || "Failed to load individual details.");
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [encodedIndividualUri, API_BASE_URL]); // Re-fetch if URI changes

    if (loading) {
        return (
            <div className="page-content individual-details-page">
                <p>Loading details for {individualUri.split('#').pop().split('/').pop()}...</p>
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page-content individual-details-page">
                <h1 className="page-title">Error Loading Details</h1>
                <p className="error-message">{error}</p>
                <p>Could not load details for: {individualUri}</p>
            </div>
        );
    }

    if (!details) {
        return (
            <div className="page-content individual-details-page">
                <h1 className="page-title">No Details Found</h1>
                <p>No information available for this individual: {individualUri}</p>
            </div>
        );
    }

    const displayLabel = details.properties.find(p => p.property_uri.includes('rdfs:label') || p.property_label === 'label')?.object_value || individualUri.split('#').pop().split('/').pop();

    return (
        <div className="page-content individual-details-page">
            <h1 className="page-title">Details for: {displayLabel}</h1>
            <p className="individual-uri">URI: <a href={details.uri} target="_blank" rel="noopener noreferrer">{details.uri}</a></p>

            <div className="details-grid">
                {details.properties.length > 0 ? (
                    details.properties.map((prop, index) => (
                        <div key={index} className="detail-item card">
                            <span className="property-label">{prop.property_label}:</span>
                            <span className="object-value">
                                {prop.object_type === 'uri' && prop.object_label ? (
                                    <a href={prop.object_value} target="_blank" rel="noopener noreferrer">
                                        {prop.object_label} ({prop.object_value.split('#').pop().split('/').pop()})
                                    </a>
                                ) : prop.object_type === 'uri' ? (
                                    <a href={prop.object_value} target="_blank" rel="noopener noreferrer">
                                        {prop.object_value.split('#').pop().split('/').pop()}
                                    </a>
                                ) : (
                                    prop.object_value
                                )}
                            </span>
                        </div>
                    ))
                ) : (
                    <p>No properties found for this individual.</p>
                )}
            </div>
        </div>
    );
}

export default IndividualDetails;