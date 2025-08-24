import React, { useEffect, useState } from 'react';
import axios from 'axios';

function CropIndividuals({ classToFetch }) {
  const [individuals, setIndividuals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    setIndividuals([]);

    const fetchIndividuals = async () => {
      try {
        if (classToFetch) {
          // CORRECTED URL: Now uses 'api/browse/' instead of 'api/ontologies/'
          const response = await axios.get(`http://127.0.0.1:8000/api/browse/individuals/${classToFetch}/`);
          setIndividuals(response.data);
        } else {
          setIndividuals([]);
        }
      } catch (err) {
        console.error(`Error fetching ${classToFetch} individuals:`, err);
        setError(err.message || 'An unknown error occurred while fetching individuals.');
      } finally {
        setLoading(false);
      }
    };

    fetchIndividuals();
  }, [classToFetch]);

  if (loading) {
    return <div>Loading {classToFetch} individuals...</div>;
  }

  if (error) {
    return (
      <div style={{ color: 'red', fontWeight: 'bold' }}>
        Error loading individuals for "{classToFetch}": {error}
      </div>
    );
  }

  if (individuals.length === 0) {
    return <div>No individuals found for class: {classToFetch}.</div>;
  }

  return (
    <div>
      <h3>Individuals of class: {classToFetch}</h3>
      <ul>
        {individuals.map((individual) => (
          <li key={individual.uri || individual.label || Math.random()}>
            <strong>{individual.label}</strong>
            {(individual.commonName || individual.scientificName) && (
              <span> ({individual.commonName} / {individual.scientificName})</span>
            )}
            <br /><small>{individual.uri}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CropIndividuals;