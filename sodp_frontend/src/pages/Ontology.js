import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import '../styles/Ontology.css'; 

const Ontology = () => {
    const graphContainerRef = useRef(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (graphContainerRef.current && window.webvowl && d3) {
            const loadOntology = async () => {
                const FUSEKI_ENDPOINT = 'http://localhost:3030/ncsc_data/query';
                const SPARQL_QUERY = `
                PREFIX owl: <http://www.w3.org/2002/07/owl#>
                PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
                PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
                
                SELECT ?subject ?predicate ?object
                WHERE {
                  ?subject ?predicate ?object .
                  FILTER(
                    isIRI(?subject) && 
                    (STRSTARTS(str(?subject), "http://ncsc.org/")) ||
                    (STRSTARTS(str(?object), "http://ncsc.org/"))
                  )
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
                    
                    // WebVOWL expects a specific JSON format. We need to convert the SPARQL results.
                    const formattedData = {
                        "header": {
                            "title": "NCSC Ontology",
                            "iri": "http://ncsc.org/ontology"
                        },
                        "namespace": [],
                        "metrics": {},
                        "class": [],
                        "property": []
                    };
                    
                    const classes = new Set();
                    const properties = new Set();
                    const classLinks = [];
                    
                    data.results.bindings.forEach(binding => {
                        const subject = binding.subject.value;
                        const predicate = binding.predicate.value;
                        const object = binding.object.value;
                        
                        if (predicate === 'http://www.w3.org/2000/01/rdf-schema#subClassOf') {
                            classLinks.push({
                                domain: subject,
                                range: object
                            });
                        }
                        
                        if (predicate === 'http://www.w3.org/2002/07/owl#Class') {
                            classes.add(subject);
                        } else if (predicate === 'http://www.w3.org/2002/07/owl#ObjectProperty' || predicate === 'http://www.w3.org/2002/07/owl#DatatypeProperty') {
                            properties.add(predicate);
                        }
                    });

                    formattedData.class = Array.from(classes).map(iri => ({ iri: iri }));
                    formattedData.property = Array.from(properties).map(iri => ({ iri: iri }));
                    
                    const options = window.webvowl.options();
                    const graph = window.webvowl.graph();
                    graph.options(options);
                    
                    d3.select(graphContainerRef.current).select('svg').remove();
                    d3.select(graphContainerRef.current).datum(formattedData).call(graph);
                    
                    setIsLoading(false);

                } catch (e) {
                    console.error("Failed to load ontology:", e);
                    setError("Failed to load ontology data. Please check the Fuseki server connection and the SPARQL query.");
                    setIsLoading(false);
                }
            };
            loadOntology();
        } else {
            if (!d3) { setError("D3 library not loaded. Please run 'npm install d3'."); }
            if (!window.webvowl) { setError("WebVOWL library not loaded. Please check public/index.html."); }
        }
    }, []);

    return (
        <div className="ontology-container">
            <h1>Ontology Visualization</h1>
            {isLoading && <p>Loading ontology from Fuseki...</p>}
            {error && <p className="error-message">{error}</p>}
            <div ref={graphContainerRef} className="ontology-graph-container"></div>
        </div>
    );
};

export default Ontology;