import { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  rotation: number;
  scale: number;
  delay: number;
  duration: number;
  isBean: boolean;
}

export const Confetti = ({ show }: { show: boolean }) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (show) {
      const colors = ['#f1c40f', '#e74c3c', '#3498db', '#2ecc71', '#9b59b6', '#e67e22'];
      const newParticles: Particle[] = [];
      
      for (let i = 0; i < 40; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: -10 - Math.random() * 20,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * 360,
          scale: 0.5 + Math.random() * 0.5,
          delay: Math.random() * 0.5,
          duration: 2.5 + Math.random() * 1.5,
          isBean: false,
        });
      }
      
      for (let i = 40; i < 120; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: -15 - Math.random() * 30,
          color: '',
          rotation: Math.random() * 360,
          scale: 0.6 + Math.random() * 0.8,
          delay: Math.random() * 1.5,
          duration: 3 + Math.random() * 2,
          isBean: true,
        });
      }
      
      setParticles(newParticles);
    } else {
      setParticles([]);
    }
  }, [show]);

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      zIndex: 1000,
    }}>
      {particles.map(p => (
        p.isBean ? (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${p.y}%`,
              fontSize: `${20 * p.scale}px`,
              transform: `rotate(${p.rotation}deg)`,
              animation: `confettiFall ${p.duration}s ease-out forwards`,
              animationDelay: `${p.delay}s`,
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
            }}
          >
            🫘
          </div>
        ) : (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: '12px',
              height: '12px',
              background: p.color,
              borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              transform: `rotate(${p.rotation}deg) scale(${p.scale})`,
              animation: `confettiFall ${p.duration}s ease-out forwards`,
              animationDelay: `${p.delay}s`,
            }}
          />
        )
      ))}
    </div>
  );
};
