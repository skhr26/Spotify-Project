import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

const AuthContext = createContext(null);

export const parseJwt = (token) => {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('spotify_clone_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (usernameOrEmail, password) => {
    setLoading(true);
    try {
      // The backend login checks username or email, so we send both
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: usernameOrEmail,
          email: usernameOrEmail,
          password
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      const userInfo = {
        id: data.user.id,
        username: data.user.username,
        email: data.user.email,
        role: data.user.role,
        token: data.user.token
      };

      setUser(userInfo);
      localStorage.setItem('spotify_clone_user', JSON.stringify(userInfo));
      return userInfo;
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, email, password, role) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, email, password, role }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Backend returns { message: "Created", token }
      const decoded = parseJwt(data.token);
      const userInfo = {
        id: decoded?.id || '',
        username,
        email,
        role: decoded?.role || role,
        token: data.token
      };

      setUser(userInfo);
      localStorage.setItem('spotify_clone_user', JSON.stringify(userInfo));
      return userInfo;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, { 
        method: 'POST',
        credentials: 'include'
      });
    } catch (e) {
      console.error('Logout request failed', e);
    } finally {
      setUser(null);
      localStorage.removeItem('spotify_clone_user');
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
