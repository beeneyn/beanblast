import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface AuthFormProps {
  onPlayOffline: () => void;
}

export function AuthForm({ onPlayOffline }: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const result = await login(email, password);
        if (!result.success) {
          setError(result.error || 'Login failed');
        }
      } else {
        if (password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }
        const result = await signup(email, username, password, displayName);
        if (!result.success) {
          setError(result.error || 'Signup failed');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const formStyle: React.CSSProperties = {
    background: 'linear-gradient(145deg, #8B4513, #654321)',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.1)',
    border: '3px solid #4a3728',
    maxWidth: '400px',
    width: '100%',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '8px',
    border: '2px solid #4a3728',
    background: '#f4e4bc',
    fontSize: '16px',
    marginBottom: '12px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '14px',
    borderRadius: '8px',
    border: 'none',
    background: 'linear-gradient(145deg, #2ecc71, #27ae60)',
    color: 'white',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 4px 0 #1e8449',
    marginTop: '8px',
  };

  const offlineButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    background: 'linear-gradient(145deg, #3498db, #2980b9)',
    boxShadow: '0 4px 0 #1f618d',
    marginTop: '16px',
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #2d5a27 0%, #1a3518 100%)',
      padding: '20px',
    }}>
      <h1 style={{
        fontSize: '48px',
        color: '#f4e4bc',
        textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
        marginBottom: '32px',
        fontFamily: 'serif',
      }}>
        Lotta Beans
      </h1>

      <form onSubmit={handleSubmit} style={formStyle}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            style={{
              padding: '8px 24px',
              marginRight: '8px',
              borderRadius: '20px',
              border: 'none',
              background: mode === 'login' ? '#f39c12' : 'transparent',
              color: mode === 'login' ? 'white' : '#f4e4bc',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            style={{
              padding: '8px 24px',
              borderRadius: '20px',
              border: 'none',
              background: mode === 'signup' ? '#f39c12' : 'transparent',
              color: mode === 'signup' ? 'white' : '#f4e4bc',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div style={{
            background: '#e74c3c',
            color: 'white',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '16px',
            textAlign: 'center',
          }}>
            {error}
          </div>
        )}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
          required
          autoComplete="email"
        />

        {mode === 'signup' && (
          <>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              required
              autoComplete="username"
            />
            <input
              type="text"
              placeholder="Display Name (optional)"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              style={inputStyle}
            />
          </>
        )}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
          required
          minLength={6}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            ...buttonStyle,
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Please wait...' : (mode === 'login' ? 'Login' : 'Create Account')}
        </button>

        <div style={{
          textAlign: 'center',
          marginTop: '24px',
          paddingTop: '24px',
          borderTop: '1px solid rgba(255,255,255,0.2)',
        }}>
          <p style={{ color: '#f4e4bc', marginBottom: '8px', opacity: 0.8 }}>
            Just want to try it out?
          </p>
          <button
            type="button"
            onClick={onPlayOffline}
            style={offlineButtonStyle}
          >
            Play Offline vs CPU
          </button>
        </div>
      </form>
    </div>
  );
}
