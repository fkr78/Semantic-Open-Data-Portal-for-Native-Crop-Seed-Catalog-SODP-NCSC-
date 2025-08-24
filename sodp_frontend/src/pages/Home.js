import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Home.css';

const features = [
    {
        title: "Semantic Search",
        icon: "fas fa-search",
        description: "Find specific crop varieties or characteristics using advanced semantic queries.",
        link: "/search"
    },
    {
        title: "Data Annotation",
        icon: "fas fa-database",
        description: "Contribute new data points or enrich existing entries to expand the ontology.",
        link: "/annotate"
    },
    {
        title: "Statistics & Insights",
        icon: "fas fa-chart-bar",
        description: "View comprehensive statistics about the ontology's growth and data distribution.",
        link: "/statistics"
    },
    {
        title: "Ontology Visualization",
        icon: "fas fa-sitemap",
        description: "Explore the relationships and structure of the ontology through interactive graphs.",
        link: "/ontology"
    }
];

function Home() {
    const { isAuthenticated, user } = useAuth();
    const [currentFeatureIndex, setCurrentFeatureIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentFeatureIndex(prevIndex => 
                prevIndex === features.length - 1 ? 0 : prevIndex + 1
            );
        }, 5000); // Change slide every 5 seconds

        return () => clearInterval(timer);
    }, []);

    return (
        <div className="home-page-container">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="hero-content">
                    <h1 className="hero-title">SODP-NCSC Search Engine</h1>
                    <p className="hero-subtitle">
                        Discover, Explore, and Contribute to the Native Crop Seed Ontology.
                        Your central hub for Ethiopian traditional crop seed data.
                    </p>
                    <div className="hero-actions">
                        <Link to="/search" className="hero-button primary-button">Start Searching</Link>
                        {isAuthenticated && <Link to="/annotate" className="hero-button secondary-button">Contribute Data</Link>}
                    </div>
                </div>
            </section>

            {/* Overview Section */}
            <section className="overview-section card">
                <h2>About the Ontology</h2>
                <p>
                    The Native Crop Seed Ontology (NCSO) is a structured knowledge base designed to
                    categorize and describe traditional crop seeds, particularly those native to Ethiopia.
                    It facilitates detailed information retrieval, semantic search, and data integration
                    related to crop characteristics, cultivation practices, geographical origins,
                    and ethnobotanical knowledge. Our goal is to preserve and make accessible
                    invaluable agricultural heritage.
                </p>
            </section>

            {/* Key Features Section with Slider */}
            <section className="features-section">
                <div className="slider-container">
                    <div
                        className="slider-track"
                        style={{ transform: `translateX(-${currentFeatureIndex * 100}%)` }}
                    >
                        {features.map((feature, index) => (
                            <div key={index} className="feature-item card">
                                <h3><i className={feature.icon}></i> {feature.title}</h3>
                                <p>{feature.description}</p>
                                <Link to={feature.link} className="feature-link">Go to Page</Link>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="slider-dots">
                    {features.map((_, index) => (
                        <span
                            key={index}
                            className={`dot ${currentFeatureIndex === index ? 'active' : ''}`}
                            onClick={() => setCurrentFeatureIndex(index)}
                        ></span>
                    ))}
                </div>
            </section>

            {/* The rest of the sections remain the same */}
            <section className="quick-stats-section card">
                 <h2>Quick Statistics (Example)</h2>
                 <p className="text-center">A snapshot of the current knowledge base.</p>
                 <div className="stats-container">
                     <div className="stat-box">
                         <span className="stat-number">500+</span>
                         <span className="stat-label">Crop Varieties</span>
                     </div>
                     <div className="stat-box">
                         <span className="stat-number">20+</span>
                         <span className="stat-label">Crop Classes</span>
                     </div>
                     <div className="stat-box">
                         <span className="stat-number">10000+</span>
                         <span className="stat-label">Data Triples</span>
                     </div>
                     <div className="stat-box">
                         <span className="stat-number">Ethiopia</span>
                         <span className="stat-label">Primary Focus</span>
                     </div>
                 </div>
                 <p className="text-center">
                     For more detailed statistics, visit the <Link to="/statistics" className="link-text">Statistics Page</Link>.
                 </p>
            </section>

            <section className="cta-section card">
                {isAuthenticated ? (
                    <>
                        <h2>Welcome Back, {user?.email || user?.username}!</h2>
                        <p>
                            You are ready to contribute. Click below to start annotating data.
                        </p>
                        <Link to="/annotate" className="cta-button">Start Annotating</Link>
                    </>
                ) : (
                    <>
                        <h2>Join Our Community</h2>
                        <p>
                            Your contributions are vital! Help us build a comprehensive digital
                            resource for native crop seeds.
                        </p>
                        <Link to="/login-register" className="cta-button">Get Started</Link>
                    </>
                )}
            </section>
        </div>
    );
}

export default Home;