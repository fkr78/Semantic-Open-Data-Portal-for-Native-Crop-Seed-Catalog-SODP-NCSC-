// src/components/LoginModal.js
import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../contexts/AuthContext';
import './LoginModal.css'; // <<-- CRITICAL: Make sure this line exists!

function LoginModal({ isOpen, onClose }) {
    const [isLogin, setIsLogin] = useState(true); // true for login, false for register
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const { login } = useContext(AuthContext);

    const API_BASE_URL = 'http://127.0.0.1:8000/api/seed'; // Your Django backend API URL

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(''); // Clear previous messages

        if (isLogin) {
            // Login logic
            try {
                const response = await axios.post(`${API_BASE_URL}/login/`, { username, password });
                login(response.data.user, response.data.token); // Store user and token
                setMessage('Login successful!');
                onClose(); // Close modal on success
            } catch (error) {
                setMessage(error.response?.data?.detail || 'Login failed. Please check your credentials.');
            }
        } else {
            // Register logic
            if (password !== confirmPassword) {
                setMessage('Passwords do not match.');
                return;
            }
            try {
                await axios.post(`${API_BASE_URL}/register/`, { username, email, password });
                setMessage('Registration successful! You can now log in.');
                setIsLogin(true); // Switch to login form after successful registration
                setUsername('');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
            } catch (error) {
                // Improved error message extraction
                const errorData = error.response?.data;
                if (errorData) {
                    let errorMessage = '';
                    if (errorData.username) errorMessage += `Username: ${errorData.username.join(', ')}. `;
                    if (errorData.email) errorMessage += `Email: ${errorData.email.join(', ')}. `;
                    if (errorData.password) errorMessage += `Password: ${errorData.password.join(', ')}. `;
                    if (errorMessage === '') errorMessage = 'Registration failed. Please try again.';
                    setMessage(errorMessage);
                } else {
                    setMessage('Registration failed. Please try again.');
                }
            }
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <button onClick={onClose} className="close-modal">X</button>
                {/* Applied class for styling */}
                <h2 className="modal-title">
                    {isLogin ? 'Login' : 'Register'}
                </h2>
                <form onSubmit={handleSubmit} className="auth-form">
                    <div>
                        <label className="modal-label">Username:</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="modal-input"
                            required
                        />
                    </div>
                    {!isLogin && (
                        <div>
                            <label className="modal-label">Email:</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="modal-input"
                                required
                            />
                        </div>
                    )}
                    <div>
                        <label className="modal-label">Password:</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="modal-input"
                            required
                        />
                    </div>
                    {!isLogin && (
                        <div>
                            <label className="modal-label">Confirm Password:</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="modal-input"
                                required
                            />
                        </div>
                    )}
                    <button type="submit" className="modal-submit-button">
                        {isLogin ? 'Login' : 'Register'}
                    </button>
                </form>
                {/* Applied class for styling */}
                {message && <p className={`modal-message ${message.includes('successful') ? 'success' : 'error'}`}>{message}</p>}
                <button onClick={() => setIsLogin(!isLogin)} className="modal-switch-button">
                    {isLogin ? 'Switch to Register' : 'Switch to Login'}
                </button>
            </div>
        </div>
    );
}

export default LoginModal;