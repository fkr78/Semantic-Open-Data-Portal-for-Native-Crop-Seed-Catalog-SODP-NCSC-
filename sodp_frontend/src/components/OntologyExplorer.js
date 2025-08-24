import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import '../styles/OntologyExplorer.css';

const OntologyExplorer = () => {
    const { authTokens } = useAuth();
    const [ontologyData, setOntologyData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOntologyData = async () => {
            if (!authTokens) {
                // If not logged in, just set loading to false and return.
                setIsLoading(false);
                return;
            }
            
            setIsLoading(true);
            try {
                const response = await axios.get('http://localhost:8000/api/ontology/tree/', {
                    headers: {
                        Authorization: `Bearer ${authTokens.access}`,
                    },
                });
                setOntologyData(response.data);
                setError(null);
            } catch (err) {
                console.error('Error fetching ontology data:', err);
                setError('Failed to fetch ontology data. Please ensure the backend is running and you are logged in.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchOntologyData();
    }, [authTokens]); // Re-run effect when authTokens change

    if (!authTokens) {
        return (
            <div className="ontology-explorer-container error-message">
                Please log in to view the Ontology Explorer.
            </div>
        );
    }

    if (isLoading) {
        return <div className="ontology-explorer-container">Loading ontology data...</div>;
    }

    if (error) {
        return <div className="ontology-explorer-container error-message">{error}</div>;
    }

    const renderTree = (nodes) => {
        return (
            <ul>
                {nodes.map((node, index) => (
                    <li key={index}>
                        <div className="node-label">{node.label}</div>
                        {node.children && node.children.length > 0 && renderTree(node.children)}
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <div className="ontology-explorer-container">
            <h2>Ontology Explorer</h2>
            <div className="ontology-tree">
                {renderTree(ontologyData)}
            </div>
        </div>
    );
};

export default OntologyExplorer;