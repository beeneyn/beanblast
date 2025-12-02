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
        background: 'rgba(0, 0, 0, 0.6)',
        borderRadius: '12px',
        padding: '12px',
        maxHeight: '200px',
        overflowY: 'auto',
        border: '2px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      <div style={{ 
        fontSize: '12px', 
        fontWeight: 'bold', 
        color: '#f5deb3',
        marginBottom: '8px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        paddingBottom: '4px',
      }}>
        Game Log
      </div>
      {logs.map((log, i) => (
        <div
          key={log.id}
          style={{
            fontSize: '11px',
            color: i === logs.length - 1 ? '#fff' : 'rgba(255, 255, 255, 0.7)',
            padding: '3px 0',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          }}
        >
          {log.message}
        </div>
      ))}
    </div>
  );
};
