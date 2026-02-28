import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Simple persistent auth for demo (In real app, use JWT / Supabase sessions)
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const login = async (credentials) => {
        try {
            const isSignUp = !!(credentials.name || credentials.businessName);
            const endpoint = isSignUp ? '/auth/signup' : '/auth/login';
            const response = await api.post(endpoint, credentials);
            setUser(response.data.user);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            if (credentials.role === 'buyer') {
                navigate('/buyer');
            } else {
                navigate('/retailer');
            }
            return { success: true };
        } catch (err) {
            console.error(err);
            return { success: false, error: err.response?.data?.error || 'Login failed' };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        navigate('/');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
