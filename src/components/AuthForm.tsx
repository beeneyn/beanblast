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
      background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 30%, #16213e 60%, #0f3460 100%)',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '10%',
        width: '250px',
        height: '250px',
        background: 'radial-gradient(circle, rgba(155, 89, 182, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(50px)',
        pointerEvents: 'none',
      }} />

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '40px',
        animation: 'fadeInDown 0.6s ease-out',
      }}>
        <img 
          src="/favicon.svg" 
          alt="Bean Blast" 
          style={{ 
            width: '72px', 
            height: '72px',
            filter: 'drop-shadow(0 0 25px rgba(255, 107, 53, 0.4))',
          }} 
        />
        <div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: 0,
            letterSpacing: '-1px',
          }}>
            Bean Blast
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.4)',
            fontSize: '13px',
            margin: '4px 0 0 2px',
            letterSpacing: '3px',
            textTransform: 'uppercase',
          }}>
            Battle Royale Card Game
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{
        background: 'rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(30px)',
        borderRadius: '28px',
        padding: '40px',
        border: '1px solid rgba(255,255,255,0.06)',
        maxWidth: '420px',
        width: '100%',
        boxShadow: '0 25px 80px rgba(0, 0, 0, 0.5)',
        animation: 'fadeInUp 0.6s ease-out 0.1s both',
      }}>
        <div style={{
          display: 'flex',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '14px',
          padding: '4px',
          marginBottom: '28px',
        }}>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            style={{
              flex: 1,
              padding: '14px',
              borderRadius: '12px',
              border: 'none',
              background: mode === 'login' ? 'linear-gradient(135deg, #ff6b35, #e55a2b)' : 'transparent',
              color: mode === 'login' ? 'white' : 'rgba(255,255,255,0.5)',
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
              padding: '14px',
              borderRadius: '12px',
              border: 'none',
              background: mode === 'signup' ? 'linear-gradient(135deg, #ff6b35, #e55a2b)' : 'transparent',
              color: mode === 'signup' ? 'white' : 'rgba(255,255,255,0.5)',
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
            background: 'rgba(231, 76, 60, 0.12)',
            border: '1px solid rgba(231, 76, 60, 0.25)',
            color: '#ff6b6b',
            padding: '14px 16px',
            borderRadius: '14px',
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
            <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '16px 18px',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(0,0,0,0.3)',
                fontSize: '16px',
                color: 'white',
                boxSizing: 'border-box',
                outline: 'none',
                transition: 'all 0.2s',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.4)';
                e.currentTarget.style.background = 'rgba(0,0,0,0.4)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.background = 'rgba(0,0,0,0.3)';
              }}
              required
              autoComplete="email"
            />
          </div>

          {mode === 'signup' && (
            <>
              <div>
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
                  Username
                </label>
                <input
                  type="text"
                  placeholder="coolbean123"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '16px 18px',
                    borderRadius: '14px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    background: 'rgba(0,0,0,0.3)',
                    fontSize: '16px',
                    color: 'white',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.4)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  }}
                  required
                  autoComplete="username"
                />
              </div>
              <div>
                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
                  Display Name <span style={{ opacity: 0.5 }}>(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Bean Master"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '16px 18px',
                    borderRadius: '14px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    background: 'rgba(0,0,0,0.3)',
                    fontSize: '16px',
                    color: 'white',
                    boxSizing: 'border-box',
                    outline: 'none',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.4)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  }}
                />
              </div>
            </>
          )}

          <div>
            <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginBottom: '8px', display: 'block' }}>
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '16px 18px',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'rgba(0,0,0,0.3)',
                fontSize: '16px',
                color: 'white',
                boxSizing: 'border-box',
                outline: 'none',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 107, 53, 0.4)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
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
            padding: '18px',
            borderRadius: '14px',
            border: 'none',
            background: loading ? 'rgba(255,107,53,0.4)' : 'linear-gradient(135deg, #ff6b35, #e55a2b)',
            color: 'white',
            fontSize: '17px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            marginTop: '24px',
            transition: 'all 0.3s ease',
            boxShadow: loading ? 'none' : '0 8px 30px rgba(255, 107, 53, 0.35)',
          }}
        >
          {loading ? 'Please wait...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
        </button>

        <div style={{
          marginTop: '32px',
          paddingTop: '24px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
          textAlign: 'center',
        }}>
          <p style={{ color: 'rgba(255,255,255,0.4)', marginBottom: '16px', fontSize: '14px' }}>
            Want to try without an account?
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              onClick={onPlayOffline}
              style={{
                flex: 1,
                padding: '14px',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.03)',
                color: 'white',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
              }}
            >
              <span style={{ fontSize: '18px' }}>🤖</span>
              Play vs CPU
            </button>
            {onHowToPlay && (
              <button
                type="button"
                onClick={onHowToPlay}
                style={{
                  padding: '14px 20px',
                  borderRadius: '14px',
                  border: '1px solid rgba(52, 152, 219, 0.25)',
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
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(52, 152, 219, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(52, 152, 219, 0.1)';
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
        color: 'rgba(255,255,255,0.25)',
        fontSize: '12px',
        marginTop: '24px',
      }}>
        2-5 players • Battle Royale • Cards
      </p>

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
