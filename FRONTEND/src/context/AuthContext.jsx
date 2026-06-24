import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        if (theme === 'light') {
            document.body.classList.add('light-theme');
        } else {
            document.body.classList.remove('light-theme');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light');
    };

    // Set Authorization header globally
    if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete axios.defaults.headers.common['Authorization'];
    }

    // Refresh profile on mount or token change
    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) {
                setUser(null);
                setLoading(false);
                return;
            }

            try {
                // If it is a mock token, extract email
                let email = '';
                if (token.startsWith('mock-')) {
                    email = token.replace('mock-', '');
                } else {
                    // Real token verification would decode JWT, let's extract payload locally
                    try {
                        const base64Url = token.split('.')[1];
                        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                        const jsonPayload = decodeURIComponent(
                            atob(base64)
                                .split('')
                                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                                .join('')
                        );
                        email = JSON.parse(jsonPayload).email;
                    } catch (e) {
                        console.error('Error decoding JWT', e);
                        setUser(null);
                        setLoading(false);
                        return;
                    }
                }

                const res = await axios.get(`${API_URL}/users/${email}`);
                setUser(res.data);
            } catch (err) {
                console.error('Failed to fetch user profile:', err);
                // Clear invalid token
                localStorage.removeItem('token');
                setToken('');
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [token]);

    const login = async (email, password) => {
        setLoading(true);
        try {
            // In a real application, firebase authentication happens first
            // For out-of-the-box local testing, we call mock-login
            const res = await axios.post(`${API_URL}/auth/mock-login`, { email });
            localStorage.setItem('token', res.data.token);
            setToken(res.data.token);
            setUser(res.data.user);
            return res.data.user;
        } catch (err) {
            console.error('Login error:', err);
            throw new Error(err.response?.data?.error || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    const register = async (email, name, photoURL, role, contact) => {
        setLoading(true);
        try {
            const res = await axios.post(`${API_URL}/auth/login`, { email, name, photoURL, role, contact });
            localStorage.setItem('token', res.data.token);
            setToken(res.data.token);
            setUser(res.data.user);
            return res.data.user;
        } catch (err) {
            console.error('Registration error:', err);
            throw new Error(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken('');
        setUser(null);
    };

    const updateProfile = async (email, updates) => {
        try {
            await axios.put(`${API_URL}/users/${email}`, updates);
            setUser(prev => prev ? { ...prev, ...updates } : null);
            return true;
        } catch (err) {
            console.error('Profile update error:', err);
            throw new Error(err.response?.data?.error || 'Failed to update profile');
        }
    };

    const value = {
        user,
        loading,
        token,
        login,
        register,
        logout,
        updateProfile,
        setToken,
        theme,
        toggleTheme
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}
