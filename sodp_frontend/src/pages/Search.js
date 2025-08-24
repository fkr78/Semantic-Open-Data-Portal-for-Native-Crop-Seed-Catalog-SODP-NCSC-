import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link, useLocation } from 'react-router-dom'; // 'Link' is now used
import '../styles/Search.css';

function Search() {
    const API_BASE_URL = process.env.REACT_APP_DJANGO_API_BASE_URL || 'http://127.0.0.1:8000/api';
    const location = useLocation();

    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchPerformed, setSearchPerformed] = useState(false);
    const [isSparqlMode, setIsSparqlMode] = useState(false);

    const sparqlExample = `PREFIX ncso: <http://example.org/ncso#>
SELECT ?individual ?commonName
WHERE {
    ?individual ncso:commonName ?commonName .
    FILTER (CONTAINS(LCASE(STR(?commonName)), "sorghum"))
}`;

    const performSearch = useCallback(async (query, sparqlMode) => {
        setLoading(true);
        setError(null);
        setSearchPerformed(true);
        setSearchResults([]);

        try {
            let endpoint;
            let params = {};

            if (sparqlMode) {
                endpoint = `${API_BASE_URL}/search/sparql_query/`;
                params = { query: query };
            } else {
                endpoint = `${API_BASE_URL}/search/semantic_search/`;
                params = { q: query };
            }

            const response = await axios.get(endpoint, { params });
            setSearchResults(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            console.error("Error during search:", err.response ? err.response.data : err.message);
            setError(`Failed to fetch search results: ${err.response?.data?.error || err.message}. Please check your query or try again later.`);
            setSearchResults([]);
        } finally {
            setLoading(false);
        }
    }, [API_BASE_URL]);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const initialSearch = queryParams.get('q');
        const initialMode = queryParams.get('mode');

        if (initialSearch) {
            setSearchTerm(initialSearch);
            setIsSparqlMode(initialMode === 'sparql');
            performSearch(initialSearch, initialMode === 'sparql');
        }
    }, [location.search, performSearch]);

    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
    };

    const handleSearchSubmit = async (event) => {
        event.preventDefault();
        setSearchPerformed(true);
        if (!searchTerm.trim()) {
            setSearchResults([]);
            setError("Please enter a search term or SPARQL query.");
            return;
        }
        performSearch(searchTerm, isSparqlMode);

        const newUrl = `${window.location.pathname}?q=${encodeURIComponent(searchTerm)}&mode=${isSparqlMode ? 'sparql' : 'text'}`;
        window.history.pushState({ path: newUrl }, '', newUrl);
    };

    // Helper function to render a value as a URI link or plain text
    const renderValue = (value) => {
        if (value && typeof value === 'object' && value.value) {
            if (value.type === 'uri') {
                const displayValue = value.value.split('#').pop() || value.value.split('/').pop();
                return <a href={value.value} target="_blank" rel="noopener noreferrer">{displayValue}</a>;
            }
            return value.value;
        }
        return value || '';
    };

    // Helper function to render a common name or label as a navigable link
    const renderResultLink = (result) => {
        const linkUri = result.subject?.value || result.uri || result.individual;
        const linkText = result.commonName || result.label;
        if (linkText && linkUri) {
            return (
                <h3>
                    <Link to={`/browse/details/${encodeURIComponent(linkUri)}`} className="result-link">
                        {linkText}
                    </Link>
                </h3>
            );
        }
        if (linkUri) {
            return (
                <h3>
                    <Link to={`/browse/details/${encodeURIComponent(linkUri)}`} className="result-link">
                        Unnamed Individual
                    </Link>
                </h3>
            );
        }
        return null;
    };
    
    return (
        <div className="search-page-container">
            <h1 className="search-title">Semantic Search for Native Crop Seeds</h1>
            <p className="search-description">
                Utilize our powerful semantic search engine. You can perform
                a **keyword-based search** or write **direct SPARQL queries**
                for advanced discovery.
            </p>

            <div className="search-mode-toggle">
                <button
                    className={`toggle-button ${!isSparqlMode ? 'active' : ''}`}
                    onClick={() => setIsSparqlMode(false)}
                >
                    Keyword Search
                </button>
                <button
                    className={`toggle-button ${isSparqlMode ? 'active' : ''}`}
                    onClick={() => setIsSparqlMode(true)}
                >
                    SPARQL Query
                </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="search-form">
                {isSparqlMode ? (
                    <textarea
                        placeholder={sparqlExample}
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="search-input sparql-input"
                        aria-label="Enter SPARQL query"
                        rows="8"
                    ></textarea>
                ) : (
                    <input
                        type="text"
                        placeholder="e.g., Sorghum, grownIn Ethiopia, climate dry"
                        value={searchTerm}
                        onChange={handleSearchChange}
                        className="search-input"
                        aria-label="Search native crop seeds"
                    />
                )}
                <button type="submit" className="search-button">
                    {loading ? 'Searching...' : 'Search'}
                </button>
            </form>

            {loading && <div className="loading-indicator">Loading search results...</div>}
            {error && <div className="error-message">{error}</div>}

            <div className="search-results-list">
                {Array.isArray(searchResults) && searchResults.length > 0 ? (
                    searchResults.map((result, index) => {
                        const isSemanticResult = result.subject && result.predicate && result.object && typeof result.subject === 'string';
                        const key = `result-${index}`;

                        if (isSemanticResult) {
                            return (
                                <div key={key} className="search-result-item card semantic-result">
                                    {renderResultLink(result)}
                                    <p><strong>Subject:</strong> <Link to={`/browse/details/${encodeURIComponent(result.subject)}`}>{result.subject.split('#').pop() || result.subject.split('/').pop()}</Link></p>
                                    <p><strong>Predicate:</strong> {result.predicate.split('#').pop() || result.predicate.split('/').pop()}</p>
                                    <p><strong>Object:</strong> {result.object}</p>
                                </div>
                            );
                        } else {
                            return (
                                <div key={key} className="search-result-item card sparql-result">
                                    {renderResultLink(result)}
                                    {Object.entries(result).map(([key, value]) => {
                                        // Skip the subject from the details view if a link is already rendered
                                        if (key === 'subject' || key === 'individual') return null;

                                        return (
                                            <p key={key}>
                                                <strong>{key}:</strong> {renderValue(value)}
                                            </p>
                                        );
                                    })}
                                </div>
                            );
                        }
                    })
                ) : (
                    searchPerformed && !loading && !error && (
                        <div className="no-results-message">No results found for "{searchTerm}". Try a different query.</div>
                    )
                )}
            </div>
        </div>
    );
}

export default Search;