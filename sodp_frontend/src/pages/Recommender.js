import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Select from 'react-select';
import { useAuth } from '../contexts/AuthContext';
import './Recommender.css';

const Recommender = () => {
    const { isAuthenticated, isLoading } = useAuth();

    const [selectedCropType, setSelectedCropType] = useState(null);
    const [selectedClimateZone, setSelectedClimateZone] = useState(null);
    const [selectedSoilType, setSelectedSoilType] = useState(null);
    const [selectedDesiredTrait, setSelectedDesiredTrait] = useState(null);
    const [generalKeyword, setGeneralKeyword] = useState('');

    const [cropTypeOptions, setCropTypeOptions] = useState([]);
    const [climateZoneOptions, setClimateZoneOptions] = useState([]);
    const [soilTypeOptions, setSoilTypeOptions] = useState([]);
    const [desiredTraitOptions, setDesiredTraitOptions] = useState([]);

    const [recommendations, setRecommendations] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [error, setError] = useState(null);

    const [savedRecommendations, setSavedRecommendations] = useState([]);
    const [totalSavedCount, setTotalSavedCount] = useState(0);
    const [dashboardLoading, setDashboardLoading] = useState(true);
    const [dashboardError, setDashboardError] = useState(null);

    const API_BASE_URL = 'http://127.0.0.1:8000/api';

    const getAuthHeaders = useCallback(() => {
        const token = localStorage.getItem('access_token');
        return token ? { Authorization: `Bearer ${token}` } : {};
    }, []);

    const fetchSavedRecommendations = useCallback(async () => {
        if (!isAuthenticated) {
            setDashboardLoading(false);
            return;
        }
        setDashboardLoading(true);
        setDashboardError(null);
        try {
            const headers = getAuthHeaders();
            const response = await axios.get(`${API_BASE_URL}/recommender/recommendations/dashboard/`, { headers });
            setSavedRecommendations(response.data.recent_saves || []);
            setTotalSavedCount(response.data.total_saved_count || 0);
        } catch (err) {
            console.error("Failed to fetch saved recommendations:", err);
            // This error will be fixed by the migration steps below
            setDashboardError("Failed to load saved recommendations. Please check your network and that the database is set up correctly.");
        } finally {
            setDashboardLoading(false);
        }
    }, [isAuthenticated, getAuthHeaders, API_BASE_URL]);

    useEffect(() => {
        if (!isAuthenticated) {
            setSearchLoading(false);
            setDashboardLoading(false);
            return;
        }

        const fetchFilterOptions = async () => {
            try {
                const headers = getAuthHeaders();
                const [cropTypes, climateZones, soilTypes, traits] = await Promise.all([
                    axios.get(`${API_BASE_URL}/recommender/options/crop_types/`, { headers }),
                    axios.get(`${API_BASE_URL}/recommender/options/climate_zones/`, { headers }),
                    axios.get(`${API_BASE_URL}/recommender/options/soil_types/`, { headers }),
                    axios.get(`${API_BASE_URL}/recommender/options/desired_traits/`, { headers }),
                ]);

                setCropTypeOptions(cropTypes.data.map(opt => ({ value: opt.uri, label: opt.label })));
                setClimateZoneOptions(climateZones.data.map(opt => ({ value: opt.uri, label: opt.label })));
                setSoilTypeOptions(soilTypes.data.map(opt => ({ value: opt.uri, label: opt.label })));
                setDesiredTraitOptions(traits.data.map(opt => ({ value: opt.uri, label: opt.label })));
            } catch (err) {
                setError("Failed to load filter options. Please check the backend server and your authentication.");
            }
        };

        fetchFilterOptions();
        fetchSavedRecommendations();
    }, [isAuthenticated, getAuthHeaders, API_BASE_URL, fetchSavedRecommendations]);

    const handleSearch = async () => {
        setSearchLoading(true);
        setError(null);
        setRecommendations([]);

        try {
            const payload = {
                crop_type_uri: selectedCropType?.value,
                climate_zone_uri: selectedClimateZone?.value,
                soil_type_uri: selectedSoilType?.value,
                desired_trait_uri: selectedDesiredTrait?.value,
                general_keyword: generalKeyword
            };

            const headers = getAuthHeaders();
            const response = await axios.post(`${API_BASE_URL}/recommender/recommendations/`, payload, { headers });

            console.log("Recommendations received:", response.data);

            setRecommendations(response.data.recommendations || []);

        } catch (err) {
            setError(`Error fetching recommendations: ${err.response?.data?.error || err.message}`);
            console.error("Search failed:", err.response?.data || err);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleSaveRecommendation = async (recommendation) => {
        if (!isAuthenticated) {
            alert("You must be logged in to save recommendations.");
            return;
        }

        try {
            console.log("Attempting to save recommendation:", recommendation);

            const headers = getAuthHeaders();
            const payload = {
                uri: recommendation.crop,
                commonName: recommendation.commonName,
                scientificName: recommendation.scientificName,
            };

            const response = await axios.post(`${API_BASE_URL}/recommender/recommendations/save/`, payload, { headers });

            if (response.status === 201) {
                console.log("Save successful. Response:", response.data);
                // Call fetchSavedRecommendations to update the dashboard immediately
                fetchSavedRecommendations();
                alert("Recommendation saved successfully!");
            } else {
                console.error("Unexpected response status:", response.status, response.data);
                alert("Failed to save recommendation: Unexpected server response.");
            }

        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || "Failed to save recommendation.";
            alert(`Error saving recommendation: ${errorMessage}`);
            console.error("Error saving recommendation:", err.response?.data || err);
        }
    };

    if (isLoading) {
        return <div className="recommender-container"><p>Loading authentication status...</p></div>;
    }

    if (!isAuthenticated) {
        return <div className="recommender-container"><p>You must be logged in to use the recommender.</p></div>;
    }

    return (
        <div className="recommender-container">
            <h1 className="recommender-title">Native Crop Recommender</h1>
            <p className="recommender-purpose">
                This system helps you find the most suitable native crops for your specific conditions and needs based on an agricultural ontology.
            </p>

            <div className="search-box">
                <div className="filter-grid">
                    <div className="filter-group">
                        <label>Crop Type</label>
                        <Select
                            placeholder="Select crop type"
                            options={cropTypeOptions}
                            value={selectedCropType}
                            onChange={setSelectedCropType}
                            isClearable
                        />
                    </div>
                    <div className="filter-group">
                        <label>Climate Zone</label>
                        <Select
                            placeholder="Select climate zone"
                            options={climateZoneOptions}
                            value={selectedClimateZone}
                            onChange={setSelectedClimateZone}
                            isClearable
                        />
                    </div>
                    <div className="filter-group">
                        <label>Soil Type</label>
                        <Select
                            placeholder="Select soil type"
                            options={soilTypeOptions}
                            value={selectedSoilType}
                            onChange={setSelectedSoilType}
                            isClearable
                        />
                    </div>
                    <div className="filter-group">
                        <label>Desired Trait</label>
                        <Select
                            placeholder="Select desired trait"
                            options={desiredTraitOptions}
                            value={selectedDesiredTrait}
                            onChange={setSelectedDesiredTrait}
                            isClearable
                        />
                    </div>
                    <div className="filter-group">
                        <label>General Keyword</label>
                        <input
                            type="text"
                            placeholder="e.g., Sorghum"
                            value={generalKeyword}
                            onChange={(e) => setGeneralKeyword(e.target.value)}
                        />
                    </div>
                </div>
                <button onClick={handleSearch} disabled={searchLoading} className="search-button">
                    {searchLoading ? "Searching..." : "Get Recommendations"}
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="saved-recommendations-box">
                {dashboardLoading ? (
                    <p>Loading saved recommendations...</p>
                ) : dashboardError ? (
                    <p className="error-message">{dashboardError}</p>
                ) : (
                    <>
                        <p>Total Saved Recommendations: **{totalSavedCount}**</p>
                        <h4>Your Recent Saved Items:</h4>
                        {savedRecommendations.length > 0 ? (
                            <ul className="saved-list">
                                {savedRecommendations.map((rec, idx) => (
                                    <li key={idx}>
                                        **{rec.commonName || rec.scientificName || 'Unnamed'}**
                                        <small className="saved-date"> (Saved: {new Date(rec.savedAt).toLocaleDateString()})</small>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p>You haven't saved any recommendations yet.</p>
                        )}
                    </>
                )}
            </div>

            {/* This is the section that renders the recommendations */}
            <div className="recommendation-results">
                {recommendations.length > 0 && (
                    <>
                        <div className="success-message">
                            Found {recommendations.length} recommendation(s)
                        </div>
                        {recommendations.map((rec, idx) => (
                            <div key={rec.crop || idx} className="recommendation-card">
                                <div className="card-content">
                                    <h3>{rec.commonName || rec.scientificName || 'No Name Found'}</h3>
                                    <p className="uri">
                                        <small>URI: {rec.crop}</small>
                                    </p>
                                </div>
                                <button onClick={() => handleSaveRecommendation(rec)} className="save-button">
                                    Save
                                </button>
                            </div>
                        ))}
                    </>
                )}
                {recommendations.length === 0 && !searchLoading && !error && (
                    <p className="no-recommendations-message">
                        No recommendations found for your criteria. Try adjusting your search.
                    </p>
                )}
            </div>
        </div>
    );
};

export default Recommender;