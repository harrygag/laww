import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

/**
 * Example component demonstrating Firebase Authentication usage
 *
 * This component shows how to:
 * - Sign up new users
 * - Log in existing users
 * - Log out users
 * - Reset passwords
 * - Display user information
 * - Handle authentication errors
 *
 * NOTE: This is just an example. The actual UI will be built by the frontend team.
 */
export function AuthExample() {
  const { user, userProfile, loading, error, signup, login, logout, resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [message, setMessage] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setMessage('Creating account...');
      await signup(email, password, displayName);
      setMessage('Account created successfully!');
      setEmail('');
      setPassword('');
      setDisplayName('');
    } catch (err: any) {
      setMessage(`Signup failed: ${err.message}`);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setMessage('Logging in...');
      await login(email, password);
      setMessage('Logged in successfully!');
      setEmail('');
      setPassword('');
    } catch (err: any) {
      setMessage(`Login failed: ${err.message}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setMessage('Logged out successfully!');
    } catch (err: any) {
      setMessage(`Logout failed: ${err.message}`);
    }
  };

  const handleResetPassword = async () => {
    try {
      if (!email) {
        setMessage('Please enter your email address');
        return;
      }
      await resetPassword(email);
      setMessage('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      setMessage(`Password reset failed: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>Loading authentication...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '500px', margin: '0 auto' }}>
      <h1>Firebase Auth Example</h1>

      {error && (
        <div style={{ padding: '10px', background: '#fee', border: '1px solid #f00', marginBottom: '20px' }}>
          Error: {error}
        </div>
      )}

      {message && (
        <div style={{ padding: '10px', background: '#efe', border: '1px solid #0f0', marginBottom: '20px' }}>
          {message}
        </div>
      )}

      {user ? (
        <div>
          <h2>Welcome!</h2>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>UID:</strong> {user.uid}</p>
          {userProfile && (
            <>
              <p><strong>Display Name:</strong> {userProfile.displayName}</p>
              <p><strong>Created At:</strong> {userProfile.createdAt.toLocaleString()}</p>
              <p><strong>Updated At:</strong> {userProfile.updatedAt.toLocaleString()}</p>
            </>
          )}
          <button onClick={handleLogout} style={{ padding: '10px 20px', cursor: 'pointer' }}>
            Log Out
          </button>
        </div>
      ) : (
        <div>
          <h2>Sign Up</h2>
          <form onSubmit={handleSignup} style={{ marginBottom: '30px' }}>
            <div style={{ marginBottom: '10px' }}>
              <input
                type="text"
                placeholder="Display Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <input
                type="password"
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer' }}>
              Sign Up
            </button>
          </form>

          <h2>Log In</h2>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '10px' }}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <div style={{ marginBottom: '10px' }}>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ width: '100%', padding: '8px' }}
              />
            </div>
            <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer', marginRight: '10px' }}>
              Log In
            </button>
            <button
              type="button"
              onClick={handleResetPassword}
              style={{ padding: '10px 20px', cursor: 'pointer' }}
            >
              Reset Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
