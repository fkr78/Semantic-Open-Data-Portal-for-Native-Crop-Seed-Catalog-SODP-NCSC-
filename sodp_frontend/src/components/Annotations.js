// src/components/Annotations.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Annotations({ targetUri }) {
  const [annotations, setAnnotations] = useState([]);
  const [newAnnotationText, setNewAnnotationText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [postError, setPostError] = useState(null);
  const [postSuccess, setPostSuccess] = useState('');

  const fetchAnnotations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://127.0.0.1:8000/api/annotator/annotations/?target_uri=${encodeURIComponent(targetUri)}`);
      setAnnotations(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching annotations:", err);
      setError(err);
      setLoading(false);
    }
  };

  const handleSubmitAnnotation = async (e) => {
    e.preventDefault();
    setPostError(null);
    setPostSuccess('');

    // In a real app, you'd get the auth token from user login context
    const authToken = 'YOUR_AUTH_TOKEN_HERE'; // Replace with actual token from login

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/annotator/annotations/', {
        target_uri: targetUri,
        text: newAnnotationText,
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${authToken}`, // For authenticated users
        },
      });
      setPostSuccess('Annotation added successfully!');
      setNewAnnotationText('');
      fetchAnnotations(); // Refresh the list
    } catch (err) {
      console.error("Error adding annotation:", err.response ? err.response.data : err);
      setPostError(err.response ? JSON.stringify(err.response.data) : 'Failed to add annotation.');
    }
  };

  useEffect(() => {
    if (targetUri) {
      fetchAnnotations();
    }
  }, [targetUri]);

  if (!targetUri) return <div>Select an ontology item to view annotations.</div>;
  if (loading) return <div>Loading annotations for {targetUri}...</div>;
  if (error) return <div>Error loading annotations: {error.message}</div>;

  return (
    <div>
      <h3>Annotations for: {targetUri.split('#').pop()}</h3>
      {annotations.length === 0 ? (
        <p>No annotations yet.</p>
      ) : (
        <ul>
          {annotations.map((annotation) => (
            <li key={annotation.id}>
              <p>{annotation.text}</p>
              <small>By {annotation.author_username || 'Anonymous'} on {new Date(annotation.created_at).toLocaleDateString()}</small>
            </li>
          ))}
        </ul>
      )}

      <h4>Add a new annotation:</h4>
      <form onSubmit={handleSubmitAnnotation}>
        <textarea
          value={newAnnotationText}
          onChange={(e) => setNewAnnotationText(e.target.value)}
          placeholder="Type your annotation here..."
          rows="4"
          cols="50"
          required
        ></textarea>
        <br />
        <button type="submit">Add Annotation</button>
        {postSuccess && <p style={{ color: 'green' }}>{postSuccess}</p>}
        {postError && <p style={{ color: 'red' }}>{postError}</p>}
      </form>
    </div>
  );
}

export default Annotations;