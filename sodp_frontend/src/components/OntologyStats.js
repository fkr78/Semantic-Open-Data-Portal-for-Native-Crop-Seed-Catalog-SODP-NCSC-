import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext'; // Import the useAuth hook

function OntologyStats() {
  const { authTokens } = useAuth(); // Get auth state
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      // Only fetch stats if the user is authenticated
      if (!authTokens) {
        setLoading(false);
        return;
      }

      try {
        const classCountRes = await axios.get('http://127.0.0.1:8000/api/statistics/class_count/', {
          headers: { Authorization: `Bearer ${authTokens.access}` }
        });
        const individualsPerClassRes = await axios.get('http://127.0.0.1:8000/api/statistics/individuals_per_class/', {
          headers: { Authorization: `Bearer ${authTokens.access}` }
        });
        
        setStats({
          totalClasses: classCountRes.data.total_classes,
          individualsPerClass: individualsPerClassRes.data,
        });
        setLoading(false);
      } catch (err) {
        console.error("Error fetching statistics:", err);
        setError(err);
        setLoading(false);
      }
    };

    fetchStats();
  }, [authTokens]); // Rerun the effect when authTokens changes

  if (!authTokens) return <div>Please log in to view statistics.</div>;
  if (loading) return <div>Loading statistics...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h2>Ontology Statistics</h2>
      <p>Total Classes: {stats.totalClasses}</p>
      <h3>Individuals per Class:</h3>
      <ul>
        {stats.individualsPerClass.map((item, index) => (
          <li key={index}>{item.class_label}: {item.individual_count} individuals</li>
        ))}
      </ul>
    </div>
  );
}

export default OntologyStats;