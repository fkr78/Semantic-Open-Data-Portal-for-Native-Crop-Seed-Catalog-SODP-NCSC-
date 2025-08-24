import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

// The 'webvowl' library is loaded via the public/index.html file.
// The CSS file must exist in src/styles/
import '../styles/Ontology.css';

const Ontology = () => {
  const graphContainerRef = useRef(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // We can now access the imported d3 directly.
    if (graphContainerRef.current && window.webvowl && d3) {
      
      const loadOntology = async () => {
        try {
          const response = await fetch('http://localhost:8000/api/ontology/tree/');
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const data = await response.json();

          // Access the webvowl object from the window, and d3 directly
          const options = window.webvowl.options();
          const graph = window.webvowl.graph();
          graph.options(options);
          
          d3.select(graphContainerRef.current).select('svg').remove();
          
          d3.select(graphContainerRef.current).datum(data).call(graph);
          
          setIsLoading(false);

        } catch (e) {
          console.error("Failed to load ontology:", e);
          setError("Failed to load ontology data. Please check the backend connection and the data format.");
          setIsLoading(false);
        }
      };

      loadOntology();
    } else {
        // More specific error handling
        if (!d3) {
            setError("D3 library not loaded. Please run 'npm install d3'.");
        }
        if (!window.webvowl) {
            setError("WebVOWL library not loaded. Please check index.html.");
        }
        if (!graphContainerRef.current) {
            setError("Graph container reference is not available.");
        }
    }
  }, []); // Empty dependency array to run only once

  return (
    <div className="ontology-container">
      <h1>Ontology Visualization</h1>
      {isLoading && <p>Loading ontology...</p>}
      {error && <p className="error-message">{error}</p>}
      <div ref={graphContainerRef} className="ontology-graph-container">
        {/* The WebVOWL graph will be rendered here */}
      </div>
    </div>
  );
};

export default Ontology;