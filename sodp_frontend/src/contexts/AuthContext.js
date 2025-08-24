import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            try {
                return jwtDecode(token);
            } catch (error) {
                console.error("Invalid token:", error);
                return null;
            }
        }
        return null;
    });
    const [isAuthenticated, setIsAuthenticated] = useState(!!user);
    const [isLoading, setIsLoading] = useState(true);
    const [loginMessage, setLoginMessage] = useState({ text: '', isError: false });
    const [registrationSuccess, setRegistrationSuccess] = useState(false);

    const API_BASE_URL = 'http://127.0.0.1:8000';

    const clearLoginMessage = useCallback(() => {
        setLoginMessage({ text: '', isError: false });
    }, []);

    const logoutUser = useCallback(() => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
        setIsAuthenticated(false);
    }, []);

    const updateToken = useCallback(async () => {
        const refreshToken = localStorage.getItem('refresh_token');

        if (!refreshToken) {
            console.warn("No refresh token found. User is logged out.");
            logoutUser();
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/token/refresh/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refresh: refreshToken }),
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('access_token', data.access);
                setUser(jwtDecode(data.access));
                setIsAuthenticated(true);
            } else {
                console.error("Token refresh failed:", data);
                logoutUser();
            }
        } catch (error) {
            console.error("Network error during token refresh:", error);
            logoutUser();
        } finally {
            setIsLoading(false);
        }
    }, [logoutUser]);

    useEffect(() => {
        if (!isAuthenticated && !user) {
            // User is not authenticated and has no user object, so we are done loading
            setIsLoading(false);
        } else if (user) {
            // Check if token is expired, if so, refresh it
            const token = localStorage.getItem('access_token');
            const decodedToken = jwtDecode(token);
            const isExpired = decodedToken.exp < Date.now() / 1000;
            if (isExpired) {
                updateToken();
            } else {
                setIsLoading(false);
            }
        } else if (isAuthenticated) {
             // We are authenticated but no user object yet, try to get a new token
            updateToken();
        }

        const tokenCheckInterval = setInterval(() => {
            if (isAuthenticated) {
                const token = localStorage.getItem('access_token');
                if (token) {
                    const decodedToken = jwtDecode(token);
                    const isExpired = decodedToken.exp < Date.now() / 1000;
                    if (isExpired) {
                        updateToken();
                    }
                }
            }
        }, 60000);

        return () => clearInterval(tokenCheckInterval);
    }, [isAuthenticated, user, updateToken]);

    const loginUser = async (username, password) => {
        setIsLoading(true);
        setLoginMessage({ text: '', isError: false });
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/token/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();
            if (response.status === 200) {
                localStorage.setItem('access_token', data.access);
                localStorage.setItem('refresh_token', data.refresh);
                setUser(jwtDecode(data.access));
                setIsAuthenticated(true);
                setLoginMessage({ text: 'Login successful!', isError: false });
                setIsLoading(false);
                return true;
            } else {
                setLoginMessage({ text: data.detail || 'Invalid credentials. Please try again.', isError: true });
                setIsLoading(false);
                return false;
            }
        } catch (error) {
            console.error('Login error:', error);
            setLoginMessage({ text: 'A network error occurred. Please try again.', isError: true });
            setIsLoading(false);
            return false;
        }
    };
    
    const registerUser = async (username, email, password, password2, first_name, last_name) => {
        setIsLoading(true);
        setLoginMessage({ text: '', isError: false });
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, password2, first_name, last_name }),
            });
            const data = await response.json();
            if (response.status === 201) {
                setRegistrationSuccess(true);
                setLoginMessage({ text: 'Registration successful!', isError: false });
                setIsLoading(false);
                return true;
            } else {
                let errorText = data.detail || 'Registration failed!';
                setLoginMessage({ text: errorText, isError: true });
                setIsLoading(false);
                return false;
            }
        } catch (error) {
            console.error('Registration error:', error);
            setLoginMessage({ text: 'A network error occurred. Please try again.', isError: true });
            setIsLoading(false);
            return false;
        }
    };

    const contextData = {
        user,
        isAuthenticated,
        isLoading,
        loginUser,
        registerUser,
        logoutUser,
        loginMessage,
        setLoginMessage,
        clearLoginMessage,
        registrationSuccess,
        setRegistrationSuccess,
    };

    return (
        <AuthContext.Provider value={contextData}>
            {children}
        </AuthContext.Provider>
    );
};