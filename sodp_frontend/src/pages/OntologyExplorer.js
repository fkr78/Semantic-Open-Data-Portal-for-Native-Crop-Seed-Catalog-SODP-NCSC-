import React, { useState, useEffect } from 'react';
import '../styles/OntologyExplorer.css';

const OntologyExplorer = () => {
    const [ontologyTree, setOntologyTree] = useState([]);
    const [filteredTree, setFilteredTree] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedNodes, setExpandedNodes] = useState({});
    const [selectedNode, setSelectedNode] = useState(null);
    const [details, setDetails] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSparqlTreeData = async () => {
            const FUSEKI_ENDPOINT = 'http://localhost:3030/ncsc_data/query';
            const SPARQL_QUERY = `
                PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
                SELECT ?class ?label ?subClass
                WHERE {
                    ?class a rdfs:Class .
                    OPTIONAL { ?class rdfs:label ?label . }
                    OPTIONAL { ?subClass rdfs:subClassOf ?class . }
                }
            `;
            try {
                const response = await fetch(FUSEKI_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/sparql-query',
                        'Accept': 'application/sparql-results+json'
                    },
                    body: SPARQL_QUERY
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                const tree = buildTree(data.results.bindings);
                setOntologyTree(tree);
                setFilteredTree(tree);
                setIsLoading(false);
            } catch (err) {
                console.error('Error fetching ontology tree data:', err);
                setError('Failed to fetch ontology tree. Please check if Fuseki server is running.');
                setIsLoading(false);
            }
        };
        fetchSparqlTreeData();
    }, []);

    useEffect(() => {
        const filterTree = (nodes, term) => {
            if (!term) return nodes;

            const lowerCaseTerm = term.toLowerCase();
            const filtered = [];
            
            nodes.forEach(node => {
                const hasMatch = (node.label && node.label.toLowerCase().includes(lowerCaseTerm)) ||
                                (node.uri && node.uri.toLowerCase().includes(lowerCaseTerm));
                
                const children = node.children && filterTree(node.children, term);
                
                if (hasMatch || (children && children.length > 0)) {
                    filtered.push({ ...node, children });
                }
            });
            return filtered;
        };

        const newFilteredTree = filterTree(ontologyTree, searchTerm);
        setFilteredTree(newFilteredTree);
    }, [searchTerm, ontologyTree]);

    const buildTree = (bindings) => {
        const nodes = {};
        bindings.forEach(binding => {
            const classUri = binding.class.value;
            const label = binding.label ? binding.label.value : classUri.split('/').pop();
            const subClassUri = binding.subClass ? binding.subClass.value : null;

            if (!nodes[classUri]) {
                nodes[classUri] = { uri: classUri, label, children: [] };
            }
            if (subClassUri && !nodes[subClassUri]) {
                nodes[subClassUri] = { uri: subClassUri, label: subClassUri.split('/').pop(), children: [] };
            }
            if (subClassUri) {
                const subNode = nodes[subClassUri];
                if (subNode) {
                    subNode.parent = nodes[classUri];
                    nodes[classUri].children.push(subNode);
                }
            }
        });
        const rootNodes = Object.values(nodes).filter(node => !node.parent);
        return rootNodes;
    };

    const fetchDetails = async (uri) => {
        const FUSEKI_ENDPOINT = 'http://localhost:3030/ncsc_data/query';
        const SPARQL_QUERY = `
            SELECT ?predicate ?object
            WHERE {
                <${uri}> ?predicate ?object .
            }
        `;
        try {
            const response = await fetch(FUSEKI_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/sparql-query',
                    'Accept': 'application/sparql-results+json'
                },
                body: SPARQL_QUERY
            });
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setDetails(data.results.bindings);
        } catch (err) {
            console.error('Error fetching details:', err);
            setDetails([{ error: 'Failed to fetch details.' }]);
        }
    };

    const handleNodeClick = (node) => {
        setSelectedNode(node);
        fetchDetails(node.uri);
    };

    const handleToggle = (uri) => {
        setExpandedNodes(prevState => ({
            ...prevState,
            [uri]: !prevState[uri]
        }));
    };

    const renderTree = (nodes) => {
        if (!nodes || nodes.length === 0) return null;
        return (
            <ul>
                {nodes.map((node, index) => (
                    <li key={index}>
                        <div className="node-wrapper">
                            {node.children && node.children.length > 0 && (
                                <span className="toggle-icon" onClick={() => handleToggle(node.uri)}>
                                    {expandedNodes[node.uri] ? '▼' : '►'}
                                </span>
                            )}
                            <div
                                className={`node-label ${selectedNode?.uri === node.uri ? 'selected' : ''}`}
                                onClick={() => handleNodeClick(node)}
                            >
                                {node.label}
                            </div>
                        </div>
                        {expandedNodes[node.uri] && renderTree(node.children)}
                    </li>
                ))}
            </ul>
        );
    };

    if (isLoading) {
        return <div className="loading-message">Loading ontology tree from Fuseki...</div>;
    }
    if (error) {
        return <div className="error-message">{error}</div>;
    }

    return (
        <div className="ontology-explorer-container">
            <h2>Ontology Explorer</h2>
            <div className="content-wrapper">
                <div className="search-panel">
                    <input
                        type="text"
                        placeholder="Search ontology..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                    <div className="ontology-tree">
                        {renderTree(filteredTree)}
                    </div>
                </div>
                <div className="details-panel">
                    {selectedNode ? (
                        <>
                            <h3>Details for: {selectedNode.label}</h3>
                            <div className="details-list">
                                {details.length > 0 && !details[0].error ? (
                                    details.map((detail, index) => (
                                        <div key={index} className="detail-item">
                                            <strong>{detail.predicate.value.split('/').pop()}:</strong> <span>{detail.object.value}</span>
                                        </div>
                                    ))
                                ) : (
                                    <p>No details found or error fetching data.</p>
                                )}
                            </div>
                        </>
                    ) : (
                        <p className="no-selection">Select an item from the tree to view its details.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OntologyExplorer;