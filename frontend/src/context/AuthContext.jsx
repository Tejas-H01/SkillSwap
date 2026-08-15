import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

// Configure backend API base URL
export const API_URL = 'http://localhost:8000/api';
axios.defaults.baseURL = API_URL;

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set auth header helper
  const setAuthHeader = (authToken) => {
    if (authToken) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        setAuthHeader(token);
        try {
          const res = await axios.get('/auth/me');
          if (res.data.success && res.data.data) {
            setUser(res.data.data.user);
          } else {
            handleLogout();
          }
        } catch (err) {
          console.error("Auth initialization failed", err);
          handleLogout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const handleLoginSuccess = (authToken, username, role) => {
    localStorage.setItem('token', authToken);
    localStorage.setItem('username', username);
    localStorage.setItem('role', role);
    setToken(authToken);
    setAuthHeader(authToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    setToken(null);
    setUser(null);
    setAuthHeader(null);
  };

  const register = async (username, email, password, confirmPassword) => {
    const res = await axios.post('/auth/register', {
      username,
      email,
      password,
      confirm_password: confirmPassword
    });
    return res.data;
  };

  const login = async (email, password) => {
    const res = await axios.post('/auth/login', { email, password });
    if (res.data.success && !res.data.data.requires_otp) {
      handleLoginSuccess(
        res.data.data.access_token, 
        res.data.data.username, 
        res.data.data.role
      );
    }
    return res.data;
  };

  const verifyOtp = async (email, purpose, otp) => {
    const res = await axios.post('/auth/verify-otp', { email, purpose, otp });
    if (res.data.success && res.data.data && res.data.data.access_token) {
      handleLoginSuccess(
        res.data.data.access_token, 
        res.data.data.username, 
        res.data.data.role
      );
    }
    return res.data;
  };

  const resendOtp = async (email, purpose) => {
    const res = await axios.post('/auth/resend-otp', { email, purpose });
    return res.data;
  };

  const forgotPassword = async (email) => {
    const res = await axios.post('/auth/forgot-password', { email });
    return res.data;
  };

  const resetPassword = async (email, otp, newPassword, confirmPassword) => {
    const res = await axios.post('/auth/reset-password', {
      email,
      otp,
      new_password: newPassword,
      confirm_password: confirmPassword
    });
    return res.data;
  };

  const refreshProfile = async () => {
    if (token) {
      try {
        const res = await axios.get('/users/me');
        if (res.data) {
          setUser(res.data);
          return res.data;
        }
      } catch (err) {
        console.error("Failed to refresh profile", err);
      }
    }
    return null;
  };

  return (
    <AuthContext.Provider value={{
      token,
      user,
      loading,
      login,
      register,
      verifyOtp,
      resendOtp,
      logout: handleLogout,
      forgotPassword,
      resetPassword,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
