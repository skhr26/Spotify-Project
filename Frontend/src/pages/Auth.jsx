import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Auth = () => {
  const { login, register, loading } = useAuth();
  const [isLoginTab, setIsLoginTab] = useState(true);
  
  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (isLoginTab) {
        // Log in using username or email
        await login(username || email, password);
      } else {
        // Sign up
        if (!username || !email || !password) {
          setError('Please fill in all fields');
          return;
        }
        await register(username, email, password, role);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Authentication failed');
    }
  };

  const handleTabChange = (loginTab) => {
    setIsLoginTab(loginTab);
    setError('');
    setUsername('');
    setEmail('');
    setPassword('');
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424c-.18.295-.565.387-.86.207-2.377-1.454-5.37-1.783-8.893-.982-.336.076-.67-.135-.746-.47-.077-.337.135-.67.472-.747 3.852-.88 7.15-.51 9.822 1.127.296.18.388.564.205.865zm1.224-2.723c-.226.367-.707.487-1.074.26-2.72-1.672-6.87-2.157-10.08-1.182-.413.125-.85-.107-.975-.52-.125-.413.107-.85.52-.975 3.67-1.114 8.24-.57 11.35 1.344.366.226.486.707.26 1.073zm.107-2.846C14.538 8.71 8.947 8.525 5.717 9.507c-.512.155-1.04-.133-1.197-.645-.156-.512.134-1.04.646-1.197 3.714-1.127 9.882-.916 13.882 1.46.46.273.61.87.337 1.33-.273.46-.87.61-1.33.337z"/>
            </svg>
            <span>Spotify</span>
          </div>
          <h2 className="auth-title">
            {isLoginTab ? 'Log in to Spotify' : 'Sign up to Spotify'}
          </h2>
          <p className="auth-subtitle">
            {isLoginTab ? 'To continue playing songs and albums' : 'Create an account to start listening or uploading'}
          </p>
        </div>

        <div className="auth-tabs">
          <button 
            type="button" 
            className={`auth-tab ${isLoginTab ? 'active' : ''}`}
            onClick={() => handleTabChange(true)}
          >
            Login
          </button>
          <button 
            type="button" 
            className={`auth-tab ${!isLoginTab ? 'active' : ''}`}
            onClick={() => handleTabChange(false)}
          >
            Sign Up
          </button>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {!isLoginTab && (
            <div className="form-group">
              <label className="form-label" htmlFor="username">Username</label>
              <input
                className="form-input"
                type="text"
                id="username"
                placeholder="Enter a username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required={!isLoginTab}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="email-input">
              {isLoginTab ? 'Username or Email' : 'Email Address'}
            </label>
            <input
              className="form-input"
              type="text"
              id="email-input"
              placeholder={isLoginTab ? 'Enter username or email' : 'name@domain.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password-input">Password</label>
            <input
              className="form-input"
              type="password"
              id="password-input"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {!isLoginTab && (
            <div className="form-group">
              <label className="form-label" htmlFor="role-select">Are you a Listener or Artist?</label>
              <select
                className="form-select"
                id="role-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="user">User (Listener)</option>
                <option value="artist">Artist (Creator)</option>
              </select>
            </div>
          )}

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? (
              <span className="spinner" style={{ width: '18px', height: '18px' }} />
            ) : (
              isLoginTab ? 'Log In' : 'Sign Up'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
