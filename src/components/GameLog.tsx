import { GameLog as GameLogType } from '../types/game';
import { useEffect, useRef } from 'react';

interface GameLogProps {
  logs: GameLogType[];
}

export const GameLog = ({ logs }: GameLogProps) => {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div
      ref={logRef}
      style={{
        background: 'rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        padding: '12px',
        height: '180px',
        overflowY: 'auto',
        border: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      <div style={{ 
        fontSize: '11px', 
        fontWeight: '600', 
        color: 'rgba(255, 255, 255, 0.5)',
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
      }}>
        Game Log
      </div>
      {logs.slice(-12).map((log, i, arr) => (
        <div
          key={log.id}
          style={{
            fontSize: '10px',
            color: i === arr.length - 1 ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.5)',
            padding: '4px 0',
            borderBottom: i < arr.length - 1 ? '1px solid rgba(255, 255, 255, 0.05)' : 'none',
            transition: 'color 0.3s ease',
          }}
        >
          {log.message}
        </div>
      ))}
    </div>
  );
};
