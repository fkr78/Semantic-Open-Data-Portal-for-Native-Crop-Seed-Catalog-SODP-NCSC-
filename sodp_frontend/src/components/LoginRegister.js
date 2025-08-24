import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/LoginRegister.css';

const LoginRegister = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [first_name, setFirstName] = useState('');
    const [last_name, setLastName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const { 
        loginUser, 
        registerUser, 
        isLoading, 
        loginMessage, 
        setLoginMessage, 
        clearLoginMessage,
        registrationSuccess,
        setRegistrationSuccess
    } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        clearLoginMessage();
        setRegistrationSuccess(false); // Reset success state on form mode change
    }, [isLogin, clearLoginMessage, setRegistrationSuccess]);

    const toggleFormMode = () => {
        setIsLogin(!isLogin);
        clearLoginMessage();
        setRegistrationSuccess(false);
    };

    const handleLoginSwitch = () => {
        setIsLogin(true);
        clearLoginMessage();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        clearLoginMessage();

        if (isLogin) {
            const success = await loginUser(username, password);
            if (success) {
                navigate('/recommender');
            }
        } else {
            if (password !== confirmPassword) {
                setLoginMessage({ text: 'Passwords do not match.', isError: true });
                return;
            }
            const success = await registerUser(username, email, password, confirmPassword, first_name, last_name);
            if (success) {
                setLoginMessage({ text: 'Registration successful! You can now log in with your username and password.', isError: false });
                setRegistrationSuccess(true);
            }
        }
    };

    return (
        <div className="login-register-container">
            <div className="form-card">
                <h2>{isLogin ? 'Login' : 'Register'}</h2>
                {loginMessage.text && (
                    <div className={`message-box ${loginMessage.isError ? 'error' : 'success'}`}>
                        {loginMessage.text}
                        {registrationSuccess && (
                            <button type="button" onClick={handleLoginSwitch} className="login-switch-btn">
                                Login here
                            </button>
                        )}
                    </div>
                )}
                <form onSubmit={handleSubmit} style={{ display: registrationSuccess ? 'none' : 'block' }}>
                    <div className="form-group">
                        <label htmlFor="username">Username</label>
                        <input
                            type="text"
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            disabled={isLoading}
                        />
                    </div>
                    {!isLogin && (
                        <>
                            <div className="form-group">
                                <label htmlFor="first_name">First Name</label>
                                <input
                                    type="text"
                                    id="first_name"
                                    value={first_name}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    required={!isLogin}
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="last_name">Last Name</label>
                                <input
                                    type="text"
                                    id="last_name"
                                    value={last_name}
                                    onChange={(e) => setLastName(e.target.value)}
                                    required={!isLogin}
                                    disabled={isLoading}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">Email</label>
                                <input
                                    type="email"
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required={!isLogin}
                                    disabled={isLoading}
                                />
                            </div>
                        </>
                    )}
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={isLoading}
                        />
                    </div>
                    {!isLogin && (
                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required={!isLogin}
                                disabled={isLoading}
                            />
                        </div>
                    )}
                    <button type="submit" className="form-button" disabled={isLoading}>
                        {isLoading ? 'Processing...' : (isLogin ? 'Login' : 'Register')}
                    </button>
                    <div className="toggle-view">
                        <p>
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                            <button type="button" onClick={toggleFormMode}>
                                {isLogin ? 'Register here' : 'Login here'}
                            </button>
                        </p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LoginRegister;