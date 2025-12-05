import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types/game';
import { playSound } from '../hooks/useSound';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  currentPlayerId: string;
}

export function ChatPanel({ messages, onSendMessage, currentPlayerId }: ChatPanelProps) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevMessageCountRef = useRef(messages.length);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    if (messages.length > prevMessageCountRef.current) {
      const latestMessage = messages[messages.length - 1];
      if (latestMessage.playerId !== currentPlayerId) {
        playSound('chatMessage');
      }
    }
    prevMessageCountRef.current = messages.length;
  }, [messages, currentPlayerId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed) {
      onSendMessage(trimmed);
      setInputValue('');
    }
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getPlayerColor = (playerId: string) => {
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6'];
    const hash = playerId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'rgba(0, 0, 0, 0.3)',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '10px 14px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        background: 'rgba(0, 0, 0, 0.2)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <span style={{ fontSize: '16px' }}>💬</span>
        <span style={{ 
          color: '#fff', 
          fontWeight: '600', 
          fontSize: '13px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          Chat
        </span>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '10px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}>
        {messages.length === 0 ? (
          <div style={{
            color: 'rgba(255, 255, 255, 0.4)',
            fontSize: '12px',
            textAlign: 'center',
            padding: '20px',
            fontStyle: 'italic',
          }}>
            No messages yet. Say hello!
          </div>
        ) : (
          messages.map((msg) => {
            const isOwnMessage = msg.playerId === currentPlayerId;
            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isOwnMessage ? 'flex-end' : 'flex-start',
                }}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  marginBottom: '2px',
                }}>
                  <span style={{
                    color: getPlayerColor(msg.playerId),
                    fontSize: '11px',
                    fontWeight: '600',
                  }}>
                    {isOwnMessage ? 'You' : msg.playerName}
                  </span>
                  <span style={{
                    color: 'rgba(255, 255, 255, 0.3)',
                    fontSize: '10px',
                  }}>
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
                <div style={{
                  background: isOwnMessage 
                    ? 'rgba(231, 76, 60, 0.3)' 
                    : 'rgba(255, 255, 255, 0.1)',
                  padding: '8px 12px',
                  borderRadius: isOwnMessage 
                    ? '12px 12px 4px 12px' 
                    : '12px 12px 12px 4px',
                  maxWidth: '85%',
                  wordBreak: 'break-word',
                }}>
                  <span style={{
                    color: '#fff',
                    fontSize: '13px',
                    lineHeight: '1.4',
                  }}>
                    {msg.message}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} style={{
        padding: '10px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        gap: '8px',
      }}>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a message..."
          maxLength={200}
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: '20px',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#fff',
            fontSize: '13px',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={!inputValue.trim()}
          style={{
            padding: '10px 16px',
            borderRadius: '20px',
            border: 'none',
            background: inputValue.trim() 
              ? 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)'
              : 'rgba(255, 255, 255, 0.1)',
            color: inputValue.trim() ? '#fff' : 'rgba(255, 255, 255, 0.4)',
            fontSize: '13px',
            fontWeight: '600',
            cursor: inputValue.trim() ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s ease',
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
