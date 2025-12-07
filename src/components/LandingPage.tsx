import { useState } from 'react';

interface LandingPageProps {
  onGetStarted: () => void;
  onPlayOffline: () => void;
  onHowToPlay: () => void;
}

export const LandingPage = ({ onGetStarted, onPlayOffline, onHowToPlay }: LandingPageProps) => {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);

  const features = [
    {
      icon: '🎴',
      title: 'Strategic Card Play',
      description: 'Attack, defend, steal, and use special abilities to outlast your opponents',
    },
    {
      icon: '👻',
      title: 'Ghost Mode',
      description: 'Hit zero beans? Become a ghost with one last chance to steal your way back!',
    },
    {
      icon: '🏆',
      title: 'Ranked Matches',
      description: 'Climb from Bronze to Legend with our ELO rating system',
    },
    {
      icon: '🎮',
      title: 'Multiple Modes',
      description: 'Play Normal, Hardcore, Shields Out, or create custom rules',
    },
    {
      icon: '🌐',
      title: 'Online Multiplayer',
      description: 'Create private games and invite friends with a simple 6-digit code',
    },
    {
      icon: '🤖',
      title: 'CPU Opponents',
      description: 'Practice against AI opponents powered by intelligent strategies',
    },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: '150px',
        height: '150px',
        opacity: 0.05,
        transform: 'rotate(-15deg)',
      }}>
        <img src="/thesvgicon.svg" alt="" style={{ width: '100%', height: '100%' }} />
      </div>
      <div style={{
        position: 'absolute',
        bottom: '15%',
        right: '8%',
        width: '120px',
        height: '120px',
        opacity: 0.05,
        transform: 'rotate(20deg)',
      }}>
        <img src="/thesvgicon.svg" alt="" style={{ width: '100%', height: '100%' }} />
      </div>

      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        textAlign: 'center',
        position: 'relative',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          marginBottom: '24px',
        }}>
          <img 
            src="/thesvgicon.svg" 
            alt="Bean Blast" 
            style={{ 
              width: '100px', 
              height: '100px',
              filter: 'drop-shadow(0 0 30px rgba(255, 107, 53, 0.5))',
            }} 
          />
        </div>
        
        <h1 style={{
          fontSize: 'clamp(48px, 10vw, 80px)',
          fontWeight: 'bold',
          color: '#ff6b35',
          textShadow: '0 4px 30px rgba(255, 107, 53, 0.4)',
          margin: '0 0 16px 0',
          letterSpacing: '-2px',
        }}>
          Bean Blast
        </h1>
        
        <p style={{
          fontSize: 'clamp(18px, 3vw, 24px)',
          color: 'rgba(255, 255, 255, 0.8)',
          maxWidth: '600px',
          margin: '0 0 40px 0',
          lineHeight: 1.5,
        }}>
          The ultimate battle royale card game. Compete against 2-5 players to be the last one standing with beans!
        </p>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: 'center',
          marginBottom: '40px',
        }}>
          <button
            onClick={onGetStarted}
            style={{
              padding: '18px 48px',
              fontSize: '20px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
              color: 'white',
              border: 'none',
              borderRadius: '50px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 8px 30px rgba(255, 107, 53, 0.4)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(255, 107, 53, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(255, 107, 53, 0.4)';
            }}
          >
            Play Now
          </button>
          
          <button
            onClick={onPlayOffline}
            style={{
              padding: '18px 36px',
              fontSize: '18px',
              fontWeight: 'bold',
              background: 'transparent',
              color: '#ff6b35',
              border: '2px solid #ff6b35',
              borderRadius: '50px',
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 107, 53, 0.1)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Try Offline
          </button>
        </div>

        <button
          onClick={onHowToPlay}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            background: 'transparent',
            color: 'rgba(255, 255, 255, 0.6)',
            border: 'none',
            cursor: 'pointer',
            textDecoration: 'underline',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.6)';
          }}
        >
          How to Play
        </button>

        <div style={{
          position: 'absolute',
          bottom: '40px',
          animation: 'bounce 2s infinite',
        }}>
          <span style={{ fontSize: '32px', opacity: 0.5 }}>↓</span>
        </div>
      </section>

      <section style={{
        padding: '80px 20px',
        background: 'rgba(0, 0, 0, 0.2)',
      }}>
        <h2 style={{
          fontSize: '36px',
          fontWeight: 'bold',
          color: 'white',
          textAlign: 'center',
          marginBottom: '60px',
        }}>
          Game Features
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px',
          maxWidth: '1200px',
          margin: '0 auto',
        }}>
          {features.map((feature, index) => (
            <div
              key={index}
              onMouseEnter={() => setHoveredFeature(index)}
              onMouseLeave={() => setHoveredFeature(null)}
              style={{
                padding: '32px',
                background: hoveredFeature === index 
                  ? 'rgba(255, 107, 53, 0.15)' 
                  : 'rgba(255, 255, 255, 0.05)',
                borderRadius: '20px',
                border: hoveredFeature === index 
                  ? '1px solid rgba(255, 107, 53, 0.3)' 
                  : '1px solid rgba(255, 255, 255, 0.1)',
                transition: 'all 0.3s',
                transform: hoveredFeature === index ? 'translateY(-5px)' : 'translateY(0)',
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>
                {feature.icon}
              </div>
              <h3 style={{
                fontSize: '22px',
                fontWeight: 'bold',
                color: 'white',
                marginBottom: '12px',
              }}>
                {feature.title}
              </h3>
              <p style={{
                fontSize: '16px',
                color: 'rgba(255, 255, 255, 0.7)',
                lineHeight: 1.6,
              }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section style={{
        padding: '80px 20px',
        textAlign: 'center',
      }}>
        <h2 style={{
          fontSize: '36px',
          fontWeight: 'bold',
          color: 'white',
          marginBottom: '24px',
        }}>
          How It Works
        </h2>
        
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '40px',
          maxWidth: '1000px',
          margin: '0 auto 60px',
        }}>
          {[
            { step: '1', title: 'Draw Cards', desc: 'Build your hand each turn' },
            { step: '2', title: 'Play Actions', desc: 'Use 2 action points wisely' },
            { step: '3', title: 'Outlast Others', desc: 'Be the last with beans!' },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center', flex: '1', minWidth: '200px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '36px',
                fontWeight: 'bold',
                color: 'white',
                margin: '0 auto 20px',
                boxShadow: '0 8px 30px rgba(255, 107, 53, 0.3)',
              }}>
                {item.step}
              </div>
              <h3 style={{ fontSize: '22px', color: 'white', marginBottom: '8px' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.6)' }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={onGetStarted}
          style={{
            padding: '20px 60px',
            fontSize: '22px',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 8px 30px rgba(255, 107, 53, 0.4)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)';
            e.currentTarget.style.boxShadow = '0 12px 40px rgba(255, 107, 53, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(255, 107, 53, 0.4)';
          }}
        >
          Start Playing
        </button>
      </section>

      <footer style={{
        padding: '40px 20px',
        textAlign: 'center',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          marginBottom: '16px',
        }}>
          <img src="/thesvgicon.svg" alt="" style={{ width: '32px', height: '32px' }} />
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#ff6b35' }}>
            Bean Blast
          </span>
        </div>
        <p style={{ fontSize: '14px', color: 'rgba(255, 255, 255, 0.4)' }}>
          A battle royale card game for 2-5 players
        </p>
      </footer>

      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
      `}</style>
    </div>
  );
};
