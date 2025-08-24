// C:\Users\Kevlar\Sodp_Project\sodp_frontend\src\components\Statistics.js

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Pie, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import '../styles/Statistics.css';

// Make sure all required chart elements are registered
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

function Statistics() {
    // Ensure this environment variable is set in your .env file
    const API_BASE_URL = process.env.REACT_APP_DJANGO_API_BASE_URL || 'http://127.0.0.1:8000/api';

    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStatistics = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE_URL}/statistics/`);
            setStatistics(response.data);
        } catch (err) {
            console.error('Error fetching statistics:', err.message);
            setError(`Failed to load statistics. Backend error: ${err.message}. Please ensure the backend is running and the SPARQL endpoint is accessible.`);
        } finally {
            setLoading(false);
        }
    }, [API_BASE_URL]);

    useEffect(() => {
        fetchStatistics();
    }, [fetchStatistics]);

    const getChartData = (dataObject, title) => {
        if (!dataObject || Object.keys(dataObject).length === 0) {
            return null; // Return null if no data to avoid chart errors
        }
        const labels = Object.keys(dataObject);
        const data = Object.values(dataObject);
        const backgroundColor = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#E7E9ED',
            '#4a148c', '#880e4f', '#004d40', '#1b5e20', '#827717', '#e65100', '#212121'
        ];
        return {
            labels,
            datasets: [
                {
                    label: title,
                    data,
                    backgroundColor: labels.map((_, i) => backgroundColor[i % backgroundColor.length]),
                    borderColor: labels.map((_, i) => backgroundColor[i % backgroundColor.length].replace('0.2', '1')),
                    borderWidth: 1,
                },
            ],
        };
    };

    if (loading) {
        return (
            <div className="statistics-page-container">
                <h1 className="statistics-title">Ontology Statistics</h1>
                <div className="loading-indicator">Loading statistics...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="statistics-page-container">
                <h1 className="statistics-title">Ontology Statistics</h1>
                <div className="error-message">{error}</div>
            </div>
        );
    }

    const totalStats = Object.values(statistics).reduce((acc, current) => {
        if (typeof current === 'number') {
            return acc + current;
        }
        return acc;
    }, 0);

    if (!statistics || totalStats === 0) {
        return (
            <div className="statistics-page-container">
                <h1 className="statistics-title">Ontology Statistics</h1>
                <div className="no-data-message">No statistics available from the backend.</div>
            </div>
        );
    }
    
    // Helper function to render a chart if data exists
    const renderChart = (data, title, type = 'pie') => {
        const chartData = getChartData(data, title);
        if (!chartData) return null;
        
        return (
            <div className="chart-card">
                <h3 className="chart-title">{title}</h3>
                {type === 'pie' ? <Pie data={chartData} /> : <Bar data={chartData} />}
            </div>
        );
    };

    return (
        <div className="statistics-page-container">
            <h1 className="statistics-title">Ontology Statistics</h1>
            <p className="statistics-description">
                Explore key metrics and insights about the data within the Native Crop Seed Ontology.
            </p>

            <div className="statistics-grid">
                {/* Total Triples */}
                {statistics.total_triples !== undefined && (
                    <div className="statistic-card">
                        <h3 className="statistic-card-title">Total Triples</h3>
                        <p className="statistic-card-value">{statistics.total_triples}</p>
                        <p className="statistic-card-description">Total number of RDF statements in the ontology.</p>
                    </div>
                )}
                
                {renderChart(statistics.crop_type_distribution, 'Crop Type Distribution', 'pie')}
                {renderChart(statistics.geographical_distribution, 'Geographical Distribution', 'bar')}
                {renderChart(statistics.rainfall_distribution, 'Rainfall Requirement Distribution', 'bar')}
                {renderChart(statistics.genetic_diversity_distribution, 'Genetic Diversity Distribution', 'pie')}
                {renderChart(statistics.reference_distribution, 'Reference Distribution', 'bar')}

                {/* You can add more cards here for other key metrics */}
            </div>
        </div>
    );
}

export default Statistics;