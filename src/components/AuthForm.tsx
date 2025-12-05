import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface AuthFormProps {
  onPlayOffline: () => void;
  onHowToPlay?: () => void;
}

export function AuthForm({ onPlayOffline, onHowToPlay }: AuthFormProps) {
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

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        fontSize: '60px',
        opacity: 0.1,
        transform: 'rotate(-15deg)',
      }}>🫘</div>
      <div style={{
        position: 'absolute',
        bottom: '15%',
        right: '8%',
        fontSize: '80px',
        opacity: 0.1,
        transform: 'rotate(20deg)',
      }}>💥</div>
      <div style={{
        position: 'absolute',
        top: '30%',
        right: '15%',
        fontSize: '40px',
        opacity: 0.08,
      }}>🎴</div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '40px',
      }}>
        <span style={{ fontSize: '64px' }}>🫘</span>
        <div>
          <h1 style={{
            fontSize: '52px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #ff6b35, #f7c59f)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            letterSpacing: '-1px',
          }}>
            Bean Blast
          </h1>
          <p style={{
            color: '#a0a0a0',
            fontSize: '14px',
            margin: '4px 0 0 2px',
            letterSpacing: '3px',
            textTransform: 'uppercase',
          }}>
            Battle Royale Card Game
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(20px)',
        borderRadius: '24px',
        padding: '40px',
        border: '1px solid rgba(255,255,255,0.08)',
        maxWidth: '420px',
        width: '100%',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      }}>
        <div style={{
          display: 'flex',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          padding: '4px',
          marginBottom: '28px',
        }}>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '10px',
              border: 'none',
              background: mode === 'login' ? 'linear-gradient(135deg, #ff6b35, #e55a2b)' : 'transparent',
              color: mode === 'login' ? 'white' : '#888',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            style={{
              flex: 1,
              padding: '12px',
              borderRadius: '10px',
              border: 'none',
              background: mode === 'signup' ? 'linear-gradient(135deg, #ff6b35, #e55a2b)' : 'transparent',
              color: mode === 'signup' ? 'white' : '#888',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(231, 76, 60, 0.15)',
            border: '1px solid rgba(231, 76, 60, 0.3)',
            color: '#ff6b6b',
            padding: '14px 16px',
            borderRadius: '12px',
            marginBottom: '20px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <span>⚠️</span> {error}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ color: '#888', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.05)',
                fontSize: '16px',
                color: 'white',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'all 0.2s',
              }}
              required
              autoComplete="email"
            />
          </div>

          {mode === 'signup' && (
            <>
              <div>
                <label style={{ color: '#888', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
                  Username
                </label>
                <input
                  type="text"
                  placeholder="coolbean123"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px 18px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.05)',
                    fontSize: '16px',
                    color: 'white',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                  required
                  autoComplete="username"
                />
              </div>
              <div>
                <label style={{ color: '#888', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
                  Display Name <span style={{ opacity: 0.5 }}>(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Bean Master"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '14px 18px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.05)',
                    fontSize: '16px',
                    color: 'white',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                />
              </div>
            </>
          )}

          <div>
            <label style={{ color: '#888', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '14px 18px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.05)',
                fontSize: '16px',
                color: 'white',
                boxSizing: 'border-box',
                outline: 'none',
              }}
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '16px',
            borderRadius: '12px',
            border: 'none',
            background: loading ? 'rgba(255,107,53,0.5)' : 'linear-gradient(135deg, #ff6b35, #e55a2b)',
            color: 'white',
            fontSize: '16px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            marginTop: '24px',
            transition: 'all 0.3s ease',
            boxShadow: loading ? 'none' : '0 4px 15px rgba(255, 107, 53, 0.4)',
          }}
        >
          {loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
        </button>

        <div style={{
          marginTop: '32px',
          paddingTop: '24px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          textAlign: 'center',
        }}>
          <p style={{ color: '#666', marginBottom: '16px', fontSize: '14px' }}>
            Want to try without an account?
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              onClick={onPlayOffline}
              style={{
                flex: 1,
                padding: '14px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.15)',
                background: 'transparent',
                color: '#fff',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
              }}
            >
              <span style={{ fontSize: '18px' }}>🤖</span>
              Play Offline vs CPU
            </button>
            {onHowToPlay && (
              <button
                type="button"
                onClick={onHowToPlay}
                style={{
                  padding: '14px 20px',
                  borderRadius: '12px',
                  border: '1px solid rgba(52, 152, 219, 0.3)',
                  background: 'rgba(52, 152, 219, 0.1)',
                  color: '#3498db',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.3s ease',
                }}
              >
                <span style={{ fontSize: '18px' }}>📖</span>
                How to Play
              </button>
            )}
          </div>
        </div>
      </form>

      <p style={{
        color: '#555',
        fontSize: '12px',
        marginTop: '24px',
      }}>
        2-5 players • Battle Royale • Cards
      </p>
    </div>
  );
}
