import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Home from './pages/Home';
import OntologyExplorer from './pages/OntologyExplorer';
import Ontology from './pages/Ontology';
import Search from './pages/Search';
import LoginRegister from './components/LoginRegister';
import Recommender from './pages/Recommender';
import Annotator from './pages/Annotator';
import Upload from './pages/Upload';
import Statistics from './pages/Statistics';
import NotFound from './pages/NotFound';
import BrowseDetails from './pages/BrowseDetails';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import './styles/App.css';
import './styles/Navbar.css';
import './styles/Footer.css';
import './styles/LoginRegister.css';
import './styles/OntologyExplorer.css';
import './styles/Search.css'; // New CSS import

const PrivateRoute = ({ children }) => {
    const { isAuthenticated, isLoading } = useAuth();
    if (isLoading) { return <div>Loading...</div>; }
    return isAuthenticated ? children : <Navigate to="/login-register" />;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Navbar />
                <main className="main-content">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login-register" element={<LoginRegister />} />
                        <Route path="/ontology-explorer" element={<OntologyExplorer />} />
                        <Route path="/ontology" element={<Ontology />} /> 
                        <Route path="/search" element={<Search />} />
                        <Route path="/recommender" element={<PrivateRoute><Recommender /></PrivateRoute>} />
                        <Route path="/annotate" element={<PrivateRoute><Annotator /></PrivateRoute>} />
                        <Route path="/upload" element={<PrivateRoute><Upload /></PrivateRoute>} />
                        <Route path="/statistics" element={<PrivateRoute><Statistics /></PrivateRoute>} />
                        <Route path="/browse/details/:uri" element={<BrowseDetails />} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </main>
                <Footer />
            </AuthProvider>
        </Router>
    );
}

export default App;