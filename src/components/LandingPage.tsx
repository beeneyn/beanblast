import { useState, useEffect } from 'react';

interface LandingPageProps {
  onGetStarted: () => void;
  onPlayOffline: () => void;
  onHowToPlay: () => void;
}

export const LandingPage = ({ onGetStarted, onPlayOffline, onHowToPlay }: LandingPageProps) => {
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [floatingBeans, setFloatingBeans] = useState<{id: number, x: number, delay: number}[]>([]);

  useEffect(() => {
    const beans = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 5,
    }));
    setFloatingBeans(beans);
  }, []);

  const features = [
    {
      icon: '🎴',
      title: 'Strategic Card Play',
      description: 'Attack, defend, steal, and use special abilities to outlast your opponents',
      color: '#e74c3c',
    },
    {
      icon: '👻',
      title: 'Ghost Mode',
      description: 'Hit zero beans? Become a ghost with one last chance to steal your way back!',
      color: '#9b59b6',
    },
    {
      icon: '🏆',
      title: 'Ranked Matches',
      description: 'Climb from Bronze to Legend with our ELO rating system',
      color: '#f1c40f',
    },
    {
      icon: '🎮',
      title: 'Multiple Modes',
      description: 'Play Normal, Hardcore, Shields Out, or create custom rules',
      color: '#3498db',
    },
    {
      icon: '🌐',
      title: 'Online Multiplayer',
      description: 'Create private games and invite friends with a simple 6-digit code',
      color: '#2ecc71',
    },
    {
      icon: '🤖',
      title: 'Smart CPU',
      description: 'Practice against AI opponents powered by intelligent strategies',
      color: '#e67e22',
    },
  ];

  const showcaseCards = [
    { name: 'Flick!', emoji: '👆', type: 'Attack', color: '#e74c3c', desc: 'Deal 1 damage' },
    { name: 'Tin Can', emoji: '🛡️', type: 'Defense', color: '#3498db', desc: 'Block attacks' },
    { name: 'Bean Burrito', emoji: '🌯', type: 'Steal', color: '#f39c12', desc: 'Steal beans' },
    { name: 'Wild Bean', emoji: '🌈', type: 'Wildcard', color: 'rainbow', desc: 'Random chaos!' },
    { name: 'Fresh Can', emoji: '🥫', type: 'Healing', color: '#27ae60', desc: 'Heal beans' },
  ];

  const stats = [
    { value: '25+', label: 'Unique Cards' },
    { value: '2-5', label: 'Players' },
    { value: '8', label: 'Rank Tiers' },
    { value: '4', label: 'Game Modes' },
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a0a15 0%, #1a1a2e 30%, #16213e 60%, #0f3460 100%)',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {floatingBeans.map((bean) => (
        <div
          key={bean.id}
          style={{
            position: 'fixed',
            left: `${bean.x}%`,
            top: '-50px',
            fontSize: '24px',
            opacity: 0.15,
            animation: `floatDown 15s linear infinite`,
            animationDelay: `${bean.delay}s`,
            pointerEvents: 'none',
            zIndex: 0,
          }}
        >
          🫘
        </div>
      ))}

      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: '200px',
        height: '200px',
        background: 'radial-gradient(circle, rgba(255, 107, 53, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(40px)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '20%',
        right: '10%',
        width: '300px',
        height: '300px',
        background: 'radial-gradient(circle, rgba(155, 89, 182, 0.1) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(60px)',
        pointerEvents: 'none',
      }} />

      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          marginBottom: '24px',
          animation: 'fadeInDown 0.8s ease-out',
        }}>
          <img 
            src="/favicon.svg" 
            alt="Bean Blast" 
            style={{ 
              width: '120px', 
              height: '120px',
              filter: 'drop-shadow(0 0 40px rgba(255, 107, 53, 0.6))',
              animation: 'pulse 3s ease-in-out infinite',
            }} 
          />
        </div>
        
        <h1 style={{
          fontSize: 'clamp(52px, 12vw, 90px)',
          fontWeight: 'bold',
          background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ff6b35 100%)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          textShadow: 'none',
          margin: '0 0 16px 0',
          letterSpacing: '-3px',
          animation: 'fadeInUp 0.8s ease-out 0.2s both',
        }}>
          Bean Blast
        </h1>

        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          animation: 'fadeInUp 0.8s ease-out 0.3s both',
        }}>
          <span style={{
            padding: '6px 16px',
            background: 'rgba(255, 107, 53, 0.2)',
            border: '1px solid rgba(255, 107, 53, 0.3)',
            borderRadius: '20px',
            color: '#ff6b35',
            fontSize: '14px',
            fontWeight: '600',
          }}>
            Battle Royale
          </span>
          <span style={{
            padding: '6px 16px',
            background: 'rgba(155, 89, 182, 0.2)',
            border: '1px solid rgba(155, 89, 182, 0.3)',
            borderRadius: '20px',
            color: '#9b59b6',
            fontSize: '14px',
            fontWeight: '600',
          }}>
            Card Game
          </span>
          <span style={{
            padding: '6px 16px',
            background: 'rgba(46, 204, 113, 0.2)',
            border: '1px solid rgba(46, 204, 113, 0.3)',
            borderRadius: '20px',
            color: '#2ecc71',
            fontSize: '14px',
            fontWeight: '600',
          }}>
            Multiplayer
          </span>
        </div>
        
        <p style={{
          fontSize: 'clamp(18px, 3vw, 24px)',
          color: 'rgba(255, 255, 255, 0.75)',
          maxWidth: '650px',
          margin: '0 0 48px 0',
          lineHeight: 1.6,
          animation: 'fadeInUp 0.8s ease-out 0.4s both',
        }}>
          Outsmart your opponents in this fast-paced card battle. Attack, defend, steal beans, and be the last player standing!
        </p>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: 'center',
          marginBottom: '32px',
          animation: 'fadeInUp 0.8s ease-out 0.5s both',
        }}>
          <button
            onClick={onGetStarted}
            style={{
              padding: '20px 56px',
              fontSize: '20px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '50px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 10px 40px rgba(255, 107, 53, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
              position: 'relative',
              overflow: 'hidden',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 15px 50px rgba(255, 107, 53, 0.5), inset 0 1px 0 rgba(255,255,255,0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 10px 40px rgba(255, 107, 53, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)';
            }}
          >
            Play Online
          </button>
          
          <button
            onClick={onPlayOffline}
            style={{
              padding: '20px 40px',
              fontSize: '18px',
              fontWeight: 'bold',
              background: 'rgba(255, 255, 255, 0.05)',
              color: 'white',
              border: '2px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '50px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              backdropFilter: 'blur(10px)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.4)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Play vs CPU
          </button>
        </div>

        <button
          onClick={onHowToPlay}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            background: 'transparent',
            color: 'rgba(255, 255, 255, 0.5)',
            border: 'none',
            cursor: 'pointer',
            transition: 'color 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeInUp 0.8s ease-out 0.6s both',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.9)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)';
          }}
        >
          <span style={{ fontSize: '20px' }}>📖</span>
          Learn How to Play
        </button>

        <div style={{
          position: 'absolute',
          bottom: '40px',
          animation: 'bounce 2s infinite',
        }}>
          <span style={{ fontSize: '28px', opacity: 0.4 }}>↓</span>
        </div>
      </section>

      <section style={{
        padding: '100px 20px',
        background: 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.3) 50%, transparent 100%)',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          textAlign: 'center',
          marginBottom: '60px',
        }}>
          <h2 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#ff6b35',
            textTransform: 'uppercase',
            letterSpacing: '3px',
            marginBottom: '16px',
          }}>
            Your Arsenal
          </h2>
          <h3 style={{
            fontSize: 'clamp(32px, 5vw, 48px)',
            fontWeight: 'bold',
            color: 'white',
            margin: 0,
          }}>
            Master the Cards
          </h3>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '20px',
          flexWrap: 'wrap',
          maxWidth: '900px',
          margin: '0 auto',
          perspective: '1000px',
        }}>
          {showcaseCards.map((card, index) => (
            <div
              key={index}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              style={{
                width: '140px',
                height: '200px',
                borderRadius: '16px',
                background: card.color === 'rainbow' 
                  ? 'linear-gradient(135deg, #ff6b6b, #feca57, #48dbfb, #ff9ff3, #54a0ff)'
                  : `linear-gradient(135deg, ${card.color}dd, ${card.color}88)`,
                border: `3px solid ${card.color === 'rainbow' ? '#fff' : card.color}`,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                transform: hoveredCard === index 
                  ? 'translateY(-20px) rotateY(10deg) scale(1.1)' 
                  : `translateY(${index % 2 === 0 ? '0' : '10px'})`,
                boxShadow: hoveredCard === index 
                  ? `0 25px 50px ${card.color === 'rainbow' ? 'rgba(255,107,53,0.4)' : card.color}66`
                  : '0 10px 30px rgba(0,0,0,0.3)',
                zIndex: hoveredCard === index ? 10 : 1,
              }}
            >
              <span style={{ fontSize: '48px', marginBottom: '8px' }}>{card.emoji}</span>
              <span style={{
                fontSize: '14px',
                fontWeight: 'bold',
                color: 'white',
                textShadow: '0 2px 4px rgba(0,0,0,0.3)',
              }}>
                {card.name}
              </span>
              <span style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.8)',
                marginTop: '4px',
                padding: '2px 8px',
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '10px',
              }}>
                {card.type}
              </span>
            </div>
          ))}
        </div>

        <p style={{
          textAlign: 'center',
          color: 'rgba(255,255,255,0.5)',
          marginTop: '40px',
          fontSize: '16px',
        }}>
          ...and 20+ more cards to discover!
        </p>
      </section>

      <section style={{
        padding: '80px 20px',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '40px',
          flexWrap: 'wrap',
          maxWidth: '800px',
          margin: '0 auto',
        }}>
          {stats.map((stat, index) => (
            <div key={index} style={{
              textAlign: 'center',
              minWidth: '120px',
            }}>
              <div style={{
                fontSize: '48px',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '8px',
              }}>
                {stat.value}
              </div>
              <div style={{
                fontSize: '16px',
                color: 'rgba(255,255,255,0.6)',
                fontWeight: '500',
              }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{
        padding: '100px 20px',
        background: 'rgba(0, 0, 0, 0.25)',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          textAlign: 'center',
          marginBottom: '60px',
        }}>
          <h2 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#ff6b35',
            textTransform: 'uppercase',
            letterSpacing: '3px',
            marginBottom: '16px',
          }}>
            Why Play?
          </h2>
          <h3 style={{
            fontSize: 'clamp(32px, 5vw, 48px)',
            fontWeight: 'bold',
            color: 'white',
            margin: 0,
          }}>
            Game Features
          </h3>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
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
                padding: '36px',
                background: hoveredFeature === index 
                  ? `linear-gradient(135deg, ${feature.color}15, ${feature.color}08)` 
                  : 'rgba(255, 255, 255, 0.03)',
                borderRadius: '24px',
                border: hoveredFeature === index 
                  ? `1px solid ${feature.color}40` 
                  : '1px solid rgba(255, 255, 255, 0.06)',
                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                transform: hoveredFeature === index ? 'translateY(-8px)' : 'translateY(0)',
                cursor: 'default',
              }}
            >
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '16px',
                background: `linear-gradient(135deg, ${feature.color}30, ${feature.color}10)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                marginBottom: '20px',
              }}>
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
                color: 'rgba(255, 255, 255, 0.6)',
                lineHeight: 1.7,
                margin: 0,
              }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section style={{
        padding: '100px 20px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          textAlign: 'center',
          marginBottom: '60px',
        }}>
          <h2 style={{
            fontSize: '14px',
            fontWeight: '600',
            color: '#ff6b35',
            textTransform: 'uppercase',
            letterSpacing: '3px',
            marginBottom: '16px',
          }}>
            Getting Started
          </h2>
          <h3 style={{
            fontSize: 'clamp(32px, 5vw, 48px)',
            fontWeight: 'bold',
            color: 'white',
            margin: 0,
          }}>
            Simple to Learn
          </h3>
        </div>
        
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '60px',
          maxWidth: '1000px',
          margin: '0 auto 80px',
        }}>
          {[
            { step: '1', icon: '🎴', title: 'Draw Cards', desc: 'Start each turn by drawing a card to build your hand' },
            { step: '2', icon: '⚡', title: 'Take Actions', desc: 'Use your 2 action points to play cards strategically' },
            { step: '3', icon: '🏆', title: 'Survive', desc: 'Be the last player standing with beans to win!' },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center', flex: '1', minWidth: '250px', maxWidth: '280px' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.2), rgba(247, 147, 30, 0.1))',
                border: '2px solid rgba(255, 107, 53, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px',
                margin: '0 auto 24px',
                position: 'relative',
              }}>
                {item.icon}
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  color: 'white',
                }}>
                  {item.step}
                </span>
              </div>
              <h3 style={{ fontSize: '24px', color: 'white', marginBottom: '12px', fontWeight: '600' }}>
                {item.title}
              </h3>
              <p style={{ fontSize: '16px', color: 'rgba(255, 255, 255, 0.6)', lineHeight: 1.6 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div style={{
          background: 'linear-gradient(135deg, rgba(255, 107, 53, 0.15), rgba(247, 147, 30, 0.1))',
          border: '1px solid rgba(255, 107, 53, 0.2)',
          borderRadius: '32px',
          padding: '60px 40px',
          maxWidth: '700px',
          margin: '0 auto',
        }}>
          <h3 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '16px',
          }}>
            Ready to Blast?
          </h3>
          <p style={{
            fontSize: '18px',
            color: 'rgba(255, 255, 255, 0.7)',
            marginBottom: '32px',
          }}>
            Join thousands of players in epic bean battles!
          </p>
          <button
            onClick={onGetStarted}
            style={{
              padding: '22px 64px',
              fontSize: '22px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
              color: 'white',
              border: 'none',
              borderRadius: '50px',
              cursor: 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 10px 40px rgba(255, 107, 53, 0.4)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 15px 50px rgba(255, 107, 53, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 10px 40px rgba(255, 107, 53, 0.4)';
            }}
          >
            Start Playing Now
          </button>
        </div>
      </section>

      <footer style={{
        padding: '60px 20px',
        textAlign: 'center',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          marginBottom: '20px',
        }}>
          <img src="/favicon.svg" alt="" style={{ width: '40px', height: '40px' }} />
          <span style={{ 
            fontSize: '24px', 
            fontWeight: 'bold', 
            background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Bean Blast
          </span>
        </div>
        <p style={{ fontSize: '15px', color: 'rgba(255, 255, 255, 0.4)', marginBottom: '8px' }}>
          The ultimate battle royale card game for 2-5 players
        </p>
        <p style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.25)' }}>
          Made with 🫘 and love
        </p>
      </footer>

      <style>{`
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-10px); }
          60% { transform: translateY(-5px); }
        }
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes floatDown {
          0% { transform: translateY(-50px) rotate(0deg); opacity: 0; }
          10% { opacity: 0.15; }
          90% { opacity: 0.15; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};
