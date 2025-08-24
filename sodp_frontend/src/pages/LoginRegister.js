// sodp_frontend/src/components/LoginRegister.js

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import './LoginRegister.css'; // Make sure this CSS file is correctly styled

const LoginRegister = () => {
    // State variables for managing form inputs and UI
    const [isLoginView, setIsLoginView] = useState(true);
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [registerUsername, setRegisterUsername] = useState('');
    const [registerEmail, setRegisterEmail] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [registerPassword2, setRegisterPassword2] = useState('');
    const [registerFirstName, setRegisterFirstName] = useState('');
    const [registerLastName, setRegisterLastName] = useState('');

    // Access authentication state and functions from the AuthContext
    const { 
        loginUser, 
        registerUser, 
        isAuthenticated, 
        isLoading, 
        loginMessage, 
        setLoginMessage,
        registrationSuccess,
        setRegistrationSuccess
    } = useAuth();
    
    const navigate = useNavigate();

    // Effect to handle navigation after successful login
    useEffect(() => {
        if (isAuthenticated) {
            console.log("User is authenticated, navigating to recommender...");
            navigate('/recommender');
        }
    }, [isAuthenticated, navigate]);

    // Handle login form submission
    const handleLogin = async (e) => {
        e.preventDefault();
        // The loginUser function from AuthContext will handle API call and state update
        const success = await loginUser(loginUsername, loginPassword);
        if (success) {
            console.log("Login successful.");
            // The useEffect hook will handle the navigation from here
        }
    };

    // Handle registration form submission
    const handleRegister = async (e) => {
        e.preventDefault();
        // The registerUser function will handle the API call and set registrationSuccess to true on success
        await registerUser(registerUsername, registerEmail, registerPassword, registerPassword2, registerFirstName, registerLastName);
    };

    // Function to switch between login and register views
    const handleSwitchView = () => {
        setIsLoginView(!isLoginView);
        // Clear any previous messages on view switch for a clean slate
        setLoginMessage({ text: '', isError: false }); 
        setRegistrationSuccess(false); // Clear success message state
    };

    // Function to handle the login pop-up button click
    const handleGoToLogin = () => {
        setIsLoginView(true); // Switch to the login view
        setRegistrationSuccess(false); // Hide the pop-up
        setLoginMessage({ text: 'You can now log in with your new account.', isError: false });
    };

    // Show a loading state while authentication is in progress
    if (isLoading) {
        return <div className="login-register-container"><p>Loading...</p></div>;
    }

    return (
        <div className="login-register-container">
            <div className="form-container">
                {/* View toggle buttons for Login and Register */}
                <div className="view-toggle">
                    <button 
                        onClick={handleSwitchView} 
                        className={`toggle-button ${isLoginView ? 'active' : ''}`}
                    >
                        Login
                    </button>
                    <button 
                        onClick={handleSwitchView} 
                        className={`toggle-button ${!isLoginView ? 'active' : ''}`}
                    >
                        Register
                    </button>
                </div>
                
                {/* Pop-up for successful registration */}
                {registrationSuccess ? (
                    <div className="registration-success-message">
                        <h3>Registration Successful!</h3>
                        <p>Your account has been created. You can now log in with your username and password.</p>
                        <button onClick={handleGoToLogin} className="login-link-button">
                            Go to Login
                        </button>
                    </div>
                ) : (
                    // This section renders when not in a registration success state
                    <>
                        {/* Display a dynamic message (error or success) */}
                        {loginMessage.text && (
                            <p className={`message ${loginMessage.isError ? 'error-message' : 'success-message'}`}>
                                {loginMessage.text}
                            </p>
                        )}

                        {/* Conditionally render the Login or Register form */}
                        {isLoginView ? (
                            <form onSubmit={handleLogin} className="auth-form">
                                <h2>Login</h2>
                                <input
                                    type="text"
                                    placeholder="Username"
                                    value={loginUsername}
                                    onChange={(e) => setLoginUsername(e.target.value)}
                                    required
                                />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={loginPassword}
                                    onChange={(e) => setLoginPassword(e.target.value)}
                                    required
                                />
                                <button type="submit">Login</button>
                            </form>
                        ) : (
                            <form onSubmit={handleRegister} className="auth-form">
                                <h2>Register</h2>
                                <input
                                    type="text"
                                    placeholder="Username"
                                    value={registerUsername}
                                    onChange={(e) => setRegisterUsername(e.target.value)}
                                    required
                                />
                                <input
                                    type="email"
                                    placeholder="Email"
                                    value={registerEmail}
                                    onChange={(e) => setRegisterEmail(e.target.value)}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="First Name"
                                    value={registerFirstName}
                                    onChange={(e) => setRegisterFirstName(e.target.value)}
                                />
                                <input
                                    type="text"
                                    placeholder="Last Name"
                                    value={registerLastName}
                                    onChange={(e) => setRegisterLastName(e.target.value)}
                                />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={registerPassword}
                                    onChange={(e) => setRegisterPassword(e.target.value)}
                                    required
                                />
                                <input
                                    type="password"
                                    placeholder="Confirm Password"
                                    value={registerPassword2}
                                    onChange={(e) => setRegisterPassword2(e.target.value)}
                                    required
                                />
                                <button type="submit">Register</button>
                            </form>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default LoginRegister;