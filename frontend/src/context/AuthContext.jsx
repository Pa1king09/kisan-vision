import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { getActiveApiUrl, ensureServerReady } from '../utils/mobileInit';

const getApiUrl = () => getActiveApiUrl();

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const savedToken = localStorage.getItem('cv_token');
        const savedUser = localStorage.getItem('cv_user');

        if (savedToken && savedUser && savedUser !== 'undefined') {
            try {
                const parsedUser = JSON.parse(savedUser);
                if (parsedUser) {
                    setUser(parsedUser);
                    setToken(savedToken);
                    axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
                }
            } catch (err) {
                console.error('Auth initialization error:', err);
                localStorage.removeItem('cv_token');
                localStorage.removeItem('cv_user');
            }
        }
        setLoading(false);
    }, []);


    const enterOfflineFarmerSession = (username) => {
        const offlineUser = {
            id: `offline_${username}`,
            username,
            name: username,
            offlineMode: true
        };
        const offlineToken = `offline_local_${Date.now()}`;
        localStorage.setItem('cv_token', offlineToken);
        localStorage.setItem('cv_user', JSON.stringify(offlineUser));
        setToken(offlineToken);
        setUser(offlineUser);
        toast.success('Entered Offline Farmer Mode (core tools available without server)!', { duration: 4500 });
        return { success: true, offline: true };
    };

    const login = async (username, password) => {
        await ensureServerReady().catch(() => {});
        const baseURL = getApiUrl();
        try {
            const response = await axios.post(`${baseURL}/auth/login`, { username, password });
            const { token, user: userData } = response.data.data;
            
            if (!userData || !token) {
                throw new Error('Invalid response from server');
            }

            localStorage.setItem('cv_token', token);
            localStorage.setItem('cv_user', JSON.stringify(userData));

            setToken(token);
            setUser(userData);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            toast.success('Welcome back!');
            return { success: true };
        } catch (error) {
            console.error('--- Login API Error ---');
            console.error('URL:', `${getApiUrl()}/auth/login`);
            console.error('Message:', error.message);
            if (error.response) console.error('Response Data:', error.response.data);
            
            const isNetErr = !error.response && (error.message === 'Network Error' || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED');
            if (isNetErr) {
                return enterOfflineFarmerSession(username);
            }

            let errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Login failed. Please try again.';
            toast.error(errorMessage);
            return {
                success: false,
                error: errorMessage
            };
        }
    };


    const register = async (username, password) => {
        await ensureServerReady().catch(() => {});
        const baseURL = getApiUrl();
        const payload = { username, password };
        console.log("Register payload:", payload);

        try {
            const response = await axios.post(`${baseURL}/auth/register`, payload);
            const { token, user: userData } = response.data.data;

            if (!userData || !token) {
                throw new Error('Invalid response from server');
            }

            localStorage.setItem('cv_token', token);
            localStorage.setItem('cv_user', JSON.stringify(userData));
            setToken(token);
            setUser(userData);
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            return { success: true };
        } catch (error) {
            console.error('--- Register API Error ---');
            console.error("Response status:", error.response?.status);
            console.error("Response data:", error.response?.data);
            
            const isNetErr = !error.response && (error.message === 'Network Error' || error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED');
            if (isNetErr) {
                return enterOfflineFarmerSession(username);
            }

            let errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Registration failed. Please try again.';
            toast.error(errorMessage);

            return {
                success: false,
                error: errorMessage
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('cv_token');
        localStorage.removeItem('cv_user');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
        setToken(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
