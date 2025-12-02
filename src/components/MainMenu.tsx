import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface MainMenuProps {
  onPlayOffline: () => void;
  onCreateGame: () => void;
  onJoinGame: (code: string) => void;
}

export function MainMenu({ onPlayOffline, onCreateGame, onJoinGame }: MainMenuProps) {
  const { user, logout } = useAuth();
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');

  const handleJoin = () => {
    if (joinCode.length !== 6) {
      setError('Game code must be 6 characters');
      return;
    }
    onJoinGame(joinCode.toUpperCase());
  };

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    background: 'linear-gradient(135deg, #2d5a27 0%, #1a3518 100%)',
    padding: '40px 20px',
  };

  const menuBoxStyle: React.CSSProperties = {
    background: 'linear-gradient(145deg, #8B4513, #654321)',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 2px 0 rgba(255,255,255,0.1)',
    border: '3px solid #4a3728',
    maxWidth: '450px',
    width: '100%',
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '16px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginBottom: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
  };

  const primaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    background: 'linear-gradient(145deg, #2ecc71, #27ae60)',
    color: 'white',
    boxShadow: '0 4px 0 #1e8449',
  };

  const secondaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    background: 'linear-gradient(145deg, #3498db, #2980b9)',
    color: 'white',
    boxShadow: '0 4px 0 #1f618d',
  };

  const tertiaryButtonStyle: React.CSSProperties = {
    ...buttonStyle,
    background: 'linear-gradient(145deg, #f39c12, #d68910)',
    color: 'white',
    boxShadow: '0 4px 0 #b9770e',
  };

  return (
    <div style={containerStyle}>
      <h1 style={{
        fontSize: '56px',
        color: '#f4e4bc',
        textShadow: '3px 3px 6px rgba(0,0,0,0.5)',
        marginBottom: '16px',
        fontFamily: 'serif',
      }}>
        Lotta Beans
      </h1>

      {user && (
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          padding: '12px 24px',
          borderRadius: '20px',
          marginBottom: '32px',
          color: '#f4e4bc',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <span style={{ fontSize: '24px' }}>{user.avatar || '👤'}</span>
          <span>Welcome, <strong>{user.displayName || user.username}</strong>!</span>
          <button
            onClick={logout}
            style={{
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.3)',
              color: '#f4e4bc',
              padding: '4px 12px',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Logout
          </button>
        </div>
      )}

      <div style={menuBoxStyle}>
        <h2 style={{
          color: '#f4e4bc',
          textAlign: 'center',
          marginBottom: '24px',
          fontSize: '24px',
        }}>
          Choose Your Game Mode
        </h2>

        <button
          onClick={onCreateGame}
          style={primaryButtonStyle}
        >
          <span style={{ fontSize: '24px' }}>🎮</span>
          Create Online Game
        </button>

        {!showJoinInput ? (
          <button
            onClick={() => setShowJoinInput(true)}
            style={secondaryButtonStyle}
          >
            <span style={{ fontSize: '24px' }}>🔗</span>
            Join with Code
          </button>
        ) : (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input
                type="text"
                placeholder="Enter 6-digit code"
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value.toUpperCase().slice(0, 6));
                  setError('');
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: '2px solid #4a3728',
                  background: '#f4e4bc',
                  fontSize: '18px',
                  textAlign: 'center',
                  letterSpacing: '4px',
                  fontWeight: 'bold',
                }}
                maxLength={6}
              />
              <button
                onClick={handleJoin}
                style={{
                  ...secondaryButtonStyle,
                  width: 'auto',
                  padding: '12px 24px',
                  marginBottom: 0,
                }}
              >
                Join
              </button>
            </div>
            {error && (
              <p style={{ color: '#e74c3c', textAlign: 'center', margin: 0 }}>{error}</p>
            )}
            <button
              onClick={() => { setShowJoinInput(false); setJoinCode(''); setError(''); }}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#f4e4bc',
                cursor: 'pointer',
                width: '100%',
                padding: '8px',
                opacity: 0.7,
              }}
            >
              Cancel
            </button>
          </div>
        )}

        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.2)',
          marginTop: '16px',
          paddingTop: '16px',
        }}>
          <button
            onClick={onPlayOffline}
            style={tertiaryButtonStyle}
          >
            <span style={{ fontSize: '24px' }}>🤖</span>
            Play Offline vs CPU
          </button>
        </div>

        {user && (
          <div style={{
            marginTop: '24px',
            textAlign: 'center',
            color: '#f4e4bc',
            opacity: 0.8,
          }}>
            <p style={{ margin: 0, fontSize: '14px' }}>
              Games: {user.gamesPlayed} | Wins: {user.gamesWon}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
