import { useEffect, useState, useRef, useCallback, lazy, Suspense } from 'react';
import { useGameState } from '../hooks/useGameState';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useIsMobile';
import { useRenderMode } from '../hooks/useRenderMode';
import { playSound, playRandomGameMusic, stopMusic, playMusic } from '../hooks/useSound';

const Game3DScene = lazy(() => import('../three/Game3DScene').then(m => ({ default: m.Game3DScene })));
import { ErrorBoundary } from './ErrorBoundary';
import { Card, CardSkinStyle } from './Card';
import { BeanContainer } from './BeanContainer';
import { PlayerArea } from './PlayerArea';
import { GameLog } from './GameLog';
import { ChatPanel } from './ChatPanel';
import { Confetti } from './Confetti';
import { BeanExplosion } from './BeanExplosion';
import { TargetSelector } from './TargetSelector';
import { DefensePrompt } from './DefensePrompt';
import { RulesPanel } from './RulesPanel';
import SuddenDeath from './SuddenDeath';
import { EffectStatusBar } from './EffectStatusBar';
import { RulesConfig, DEFAULT_RULES, GAME_MODE_PRESETS, ChatMessage, Card as CardType } from '../types/game';
import drawCardIcon from '/icons/drawcard.svg';
import playCardIcon from '/icons/playcard.svg';
import endTurnIcon from '/icons/endturn.svg';
import actionsIcon from '/icons/actions.svg';
import discardIcon from '/icons/discard.svg';
import flipcardIcon from '/icons/flipcard.svg';

const STORAGE_KEY = 'lottaBeans_customRules';

const loadSavedRules = (): RulesConfig => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const merged = { ...DEFAULT_RULES, ...parsed };
      if (!merged.gameMode) {
        merged.gameMode = 'normal';
      }
      if (!merged.enabledExpansions) {
        merged.enabledExpansions = [];
      }
      return merged;
    }
  } catch (e) {
    console.error('Failed to load saved rules:', e);
  }
  return { ...DEFAULT_RULES };
};

const saveRules = (rules: RulesConfig) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
  } catch (e) {
    console.error('Failed to save rules:', e);
  }
};

interface GameProps {
  initialGameState?: any;
  isOnline?: boolean;
  currentUserId?: string;
  onExit?: () => void;
}

export const Game = ({ initialGameState, isOnline = false, currentUserId, onExit }: GameProps) => {
  const isMobile = useIsMobile();
  const { renderMode, toggleRenderMode, is3D } = useRenderMode();
  const {
    gameState,
    floatingTexts,
    gameLogs,
    showConfetti,
    screenEffect,
    targetSelection,
    defensePrompt,
    currentRules,
    suddenDeathHands,
    selectedSuddenDeathCard,
    suddenDeathPlays,
    initializeGame,
    setOnlineGameState,
    drawCard,
    playCard,
    selectTarget,
    cancelTargetSelection,
    discardCard,
    endTurn,
    cpuTurn,
    canPlayCard,
    playDefenseCard,
    skipDefense,
    addLog,
    selectSuddenDeathCard,
    playSuddenDeathCard,
    cpuPlaySuddenDeath,
    revealSuddenDeathCards,
  } = useGameState();

  const { user, recordWin, recordGame } = useAuth();

  const [showRulesPanel, setShowRulesPanel] = useState(false);
  const [customRules, setCustomRules] = useState<RulesConfig>(loadSavedRules);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [animatingCard, setAnimatingCard] = useState<{ card: CardType; particles: { id: number; x: number; y: number; color: string }[] } | null>(null);
  const [winRecorded, setWinRecorded] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [eloChange, setEloChange] = useState(0);
  const [isPeeking, setIsPeeking] = useState(false);
  const [discardMode, setDiscardMode] = useState(false);
  const [discardingCard, setDiscardingCard] = useState<{ card: CardType; pieces: { id: number; x: number; y: number; rotation: number; opacity: number }[] } | null>(null);
  const [equippedSkin, setEquippedSkin] = useState<CardSkinStyle | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const gameIdRef = useRef<string | null>(initialGameState?.id || null);

  useEffect(() => {
    const fetchEquippedSkin = async () => {
      try {
        const response = await fetch('/api/user/skins', { credentials: 'include' });
        if (response.ok) {
          const data = await response.json();
          if (data.equippedSkin?.cssStyle) {
            setEquippedSkin(data.equippedSkin.cssStyle as CardSkinStyle);
          }
        }
      } catch (error) {
        console.error('Failed to fetch equipped skin:', error);
      }
    };
    fetchEquippedSkin();
  }, []);

  const triggerCardAnimation = useCallback((card: CardType) => {
    const colors = ['#ff6b35', '#f7c948', '#e74c3c', '#9b59b6', '#3498db', '#2ecc71', '#ff69b4'];
    const particles = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 300,
      y: (Math.random() - 0.5) * 300,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    
    setAnimatingCard({ card, particles });
    setTimeout(() => setAnimatingCard(null), 1000);
  }, []);

  const triggerDiscardAnimation = useCallback((card: CardType) => {
    const pieces = Array.from({ length: 8 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 200,
      y: Math.random() * 150 + 50,
      rotation: (Math.random() - 0.5) * 720,
      opacity: 1,
    }));
    
    setDiscardingCard({ card, pieces });
    setTimeout(() => setDiscardingCard(null), 800);
  }, []);

  const sendAction = useCallback((action: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'game_action', action }));
    }
  }, []);

  const handleDiscardCard = useCallback((cardId: string) => {
    if (!gameState) return;
    
    const cardToDiscard = gameState.players[gameState.currentPlayerIndex].hand.find(c => c.id === cardId);
    if (!cardToDiscard) return;
    
    playSound('discardCard');
    
    if (isOnline) {
      sendAction({ type: 'discard', cardId });
    } else {
      const result = discardCard(cardId);
      if (result) {
        triggerDiscardAnimation(result);
      }
    }
    setSelectedCardId(null);
    setDiscardMode(false);
  }, [gameState, isOnline, sendAction, discardCard, triggerDiscardAnimation]);

  const sendChatMessage = useCallback((message: string) => {
    if (isOnline && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'chat_message', message }));
    } else if (!isOnline) {
      const chatMsg: ChatMessage = {
        id: Date.now().toString(),
        playerId: 'player',
        playerName: 'You',
        message,
        timestamp: Date.now(),
      };
      setChatMessages(prev => [...prev, chatMsg]);
    }
  }, [isOnline]);

  useEffect(() => {
    const originalError = console.error;
    const originalWarn = console.warn;
    
    console.error = (...args: any[]) => {
      originalError.apply(console, args);
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
      ).join(' ');
      if (!message.includes('[vite]') && !message.includes('React DevTools')) {
        addLog(message.slice(0, 200), 'error');
      }
    };
    
    console.warn = (...args: any[]) => {
      originalWarn.apply(console, args);
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
      ).join(' ');
      if (!message.includes('[vite]') && !message.includes('React DevTools')) {
        addLog(message.slice(0, 200), 'warning');
      }
    };
    
    const handleWindowError = (event: ErrorEvent) => {
      addLog(`${event.message}`, 'error');
    };
    
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason?.message || String(event.reason);
      addLog(`Unhandled: ${reason.slice(0, 150)}`, 'error');
    };
    
    window.addEventListener('error', handleWindowError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    return () => {
      console.error = originalError;
      console.warn = originalWarn;
      window.removeEventListener('error', handleWindowError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [addLog]);

  const requestCpuChat = useCallback(async (
    cpuPlayer: any,
    actionType: string,
    lastAction?: string
  ) => {
    if (!gameState) return;
    
    try {
      const opponents = gameState.players
        .filter(p => p.id !== cpuPlayer.id && p.status !== 'eliminated')
        .map(p => ({ name: p.name, beans: p.beans, status: p.status }));

      const response = await fetch('/api/cpu-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cpuName: cpuPlayer.name,
          cpuBeans: cpuPlayer.beans,
          cpuStatus: cpuPlayer.status,
          cpuHand: cpuPlayer.hand?.map((c: any) => c.name) || [],
          opponents,
          pot: gameState.pot,
          can: gameState.can,
          actionType,
          lastAction,
        }),
      });

      let message: string | null = null;
      
      if (response.ok) {
        const data = await response.json();
        message = data.message || null;
      }
      
      if (!message) {
        const fallbackMessages = [
          "Hmm, let me think about my next move...",
          "This is getting interesting!",
          "Watch out, beans!",
          "Time to play some cards!",
          "Let's see what happens next...",
        ];
        message = fallbackMessages[Math.floor(Math.random() * fallbackMessages.length)];
      }
      
      const chatMsg: ChatMessage = {
        id: Date.now().toString() + cpuPlayer.id,
        playerId: cpuPlayer.id,
        playerName: cpuPlayer.name,
        message,
        timestamp: Date.now(),
      };
      setChatMessages(prev => [...prev, chatMsg]);
    } catch (error) {
      console.error('Failed to get CPU chat:', error);
      const fallbackMessages = [
        "...",
        "*thinking*",
        "Hmm...",
      ];
      const chatMsg: ChatMessage = {
        id: Date.now().toString() + cpuPlayer.id,
        playerId: cpuPlayer.id,
        playerName: cpuPlayer.name,
        message: fallbackMessages[Math.floor(Math.random() * fallbackMessages.length)],
        timestamp: Date.now(),
      };
      setChatMessages(prev => [...prev, chatMsg]);
    }
  }, [gameState]);

  useEffect(() => {
    if (!isOnline || !currentUserId || !gameIdRef.current) return;
    
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ 
        type: 'authenticate', 
        userId: currentUserId, 
        gameId: gameIdRef.current 
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'game_state_update' && data.gameState) {
          setOnlineGameState(data.gameState);
        } else if (data.type === 'game_state' && data.gameState) {
          setOnlineGameState(data.gameState);
        } else if (data.type === 'chat_message' && data.message) {
          setChatMessages(prev => [...prev, data.message]);
        } else if (data.type === 'action_error' && data.error) {
          console.warn('Game action error:', data.error);
        }
      } catch (e) {
        console.error('WebSocket message error:', e);
      }
    };

    return () => {
      ws.close();
    };
  }, [isOnline, currentUserId, setOnlineGameState]);

  const handleRulesChange = (newRules: RulesConfig) => {
    setCustomRules(newRules);
    saveRules(newRules);
  };

  const startGame = (playerCount: number) => {
    playRandomGameMusic();
    initializeGame(playerCount, customRules);
  };

  useEffect(() => {
    if (isOnline && initialGameState && !gameState) {
      playRandomGameMusic();
      setOnlineGameState(initialGameState);
      gameIdRef.current = initialGameState.id;
    }
  }, [isOnline, initialGameState, gameState, setOnlineGameState]);

  const prevTurnRef = useRef<number>(-1);
  const gameStartedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!gameState || isOnline) return;
    
    if (!gameStartedRef.current && gameState.turnNumber === 1) {
      gameStartedRef.current = true;
      const cpuPlayers = gameState.players.filter(p => !p.isHuman);
      cpuPlayers.forEach((cpu, index) => {
        setTimeout(() => {
          requestCpuChat(cpu, 'chat');
        }, 500 + index * 800);
      });
    }
  }, [gameState, isOnline, requestCpuChat]);

  useEffect(() => {
    if (!gameState) return;
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    
    if (!currentPlayer.isHuman && gameState.phase !== 'gameOver' && gameState.phase !== 'suddenDeath') {
      if (!isOnline && prevTurnRef.current !== gameState.turnNumber) {
        prevTurnRef.current = gameState.turnNumber;
        setTimeout(() => {
          requestCpuChat(currentPlayer, 'turn_start');
        }, 200);
      }
      
      const timeout = setTimeout(() => cpuTurn(), 1200);
      return () => clearTimeout(timeout);
    }
  }, [gameState, cpuTurn, isOnline, requestCpuChat]);

  useEffect(() => {
    if (!gameState || gameState.phase !== 'suddenDeath' || isOnline) return;
    
    const humanPlayer = gameState.players.find(p => p.isHuman);
    const humanHasPlayed = humanPlayer ? !!suddenDeathPlays[humanPlayer.id] : false;
    
    if (humanHasPlayed) {
      const timeout = setTimeout(() => {
        cpuPlaySuddenDeath();
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [gameState, suddenDeathPlays, cpuPlaySuddenDeath, isOnline]);

  useEffect(() => {
    if (gameState?.phase === 'gameOver' && gameState.winner && user && !winRecorded) {
      const localPlayer = isOnline && currentUserId
        ? gameState.players.find(p => p.id === currentUserId)
        : gameState.players.find(p => p.isHuman);
      
      setWinRecorded(true);
      
      const isWinner = localPlayer && gameState.winner.id === localPlayer.id;
      playSound(isWinner ? 'victoryChime' : 'loss');
      
      const playerCount = gameState.players.length;
      const opponentElos = gameState.players
        .filter(p => p.id !== localPlayer?.id && !p.isHuman)
        .map(() => 1000);
      
      if (isWinner) {
        recordWin(playerCount, opponentElos).then(result => {
          setCoinsEarned(result.coinsEarned);
          setEloChange(result.eloChange);
        });
      } else {
        const eliminatedPlayers = gameState.players.filter(p => p.status === 'eliminated');
        const placement = eliminatedPlayers.findIndex(p => p.id === localPlayer?.id) + 2;
        recordGame(playerCount, placement || playerCount, opponentElos).then(result => {
          setEloChange(result.eloChange);
        });
      }
    }
  }, [gameState, user, winRecorded, recordWin, recordGame, isOnline, currentUserId]);

  useEffect(() => {
    if (gameState?.turnNumber === 1) {
      setWinRecorded(false);
      setCoinsEarned(0);
      setEloChange(0);
    }
  }, [gameState?.turnNumber]);
  
  const handleDrawCard = useCallback(() => {
    playSound('drawCard');
    if (isOnline) {
      sendAction({ type: 'draw' });
    } else {
      drawCard();
    }
  }, [drawCard, isOnline, sendAction]);

  const [pendingCardPlay, setPendingCardPlay] = useState<{ cardId: string; card: any } | null>(null);

  const handlePlayCard = useCallback((cardId: string) => {
    if (!gameState) return;
    const localPlayer = gameState.players.find(p => p.id === currentUserId) || gameState.players[0];
    const card = localPlayer.hand?.find((c: any) => c.id === cardId);
    if (!card) return;
    
    playSound('playCard');
    
    if (card.type === 'attack') {
      setTimeout(() => playSound('attack'), 200);
    } else if (card.type === 'healing') {
      setTimeout(() => playSound('heal'), 200);
    } else if (card.type === 'steal') {
      setTimeout(() => playSound('steal'), 200);
    } else if (card.type === 'defense') {
      setTimeout(() => playSound('defense'), 200);
    }
    
    if (card.effect?.takeJackpot && gameState.pot > 0) {
      const potAmount = Math.min(gameState.pot, 20);
      for (let i = 0; i < potAmount; i++) {
        setTimeout(() => playSound('collectBean'), 300 + i * 80);
      }
    }
    
    triggerCardAnimation(card);
    
    if (isOnline) {
      const needsTarget = card.effect?.damage || card.effect?.steal || card.effect?.discardRandom || 
        card.effect?.instantGhost || card.effect?.randomAction || card.effect?.swapBeans ||
        ((card as any).effectDsl && (card as any).effectDsl.some((e: any) => e.target === 'opponent'));
      if (needsTarget) {
        setPendingCardPlay({ cardId, card });
      } else {
        sendAction({ type: 'play_card', cardId });
      }
    } else {
      playCard(card);
    }
  }, [gameState, currentUserId, playCard, isOnline, sendAction, triggerCardAnimation]);

  const handleSelectTarget = useCallback((targetId: string) => {
    if (isOnline && pendingCardPlay) {
      sendAction({ type: 'play_card', cardId: pendingCardPlay.cardId, targetId });
      setPendingCardPlay(null);
    } else {
      selectTarget(targetId);
    }
  }, [selectTarget, isOnline, sendAction, pendingCardPlay]);

  const handleEndTurn = useCallback(() => {
    playSound('turnChange');
    if (isOnline) {
      sendAction({ type: 'end_turn' });
    } else {
      endTurn();
    }
  }, [endTurn, isOnline, sendAction]);

  const handleDefenseCard = useCallback((card: any) => {
    playSound('defense');
    if (isOnline) {
      sendAction({ type: 'defense', cardId: card.id });
    } else {
      playDefenseCard(card);
    }
  }, [playDefenseCard, isOnline, sendAction]);

  const handleSkipDefense = useCallback(() => {
    if (isOnline) {
      sendAction({ type: 'skip_defense' });
    } else {
      skipDefense();
    }
  }, [skipDefense, isOnline, sendAction]);

  if (!gameState) {
    return (
      <div style={{
        height: '100vh',
        background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
        overflow: 'hidden',
      }}>
        {showRulesPanel && (
          <RulesPanel
            rules={customRules}
            onChange={handleRulesChange}
            onClose={() => setShowRulesPanel(false)}
          />
        )}

        <div style={{ fontSize: '80px' }}>🫘</div>
        <h1 style={{ 
          fontSize: '48px', 
          color: '#ff6b35',
          textShadow: '0 4px 20px rgba(255, 107, 53, 0.4)',
          margin: 0,
          fontWeight: 'bold',
          letterSpacing: '2px',
        }}>
          Bean Blast
        </h1>
        <p style={{ 
          color: 'rgba(255, 255, 255, 0.7)', 
          fontSize: '16px', 
          margin: 0,
          letterSpacing: '4px',
          textTransform: 'uppercase',
        }}>
          Battle Royale Card Game
        </p>
        
        {(() => {
          const currentMode = customRules.gameMode || 'normal';
          const modeColors = {
            normal: '#27ae60',
            hardcore: '#e74c3c',
            shields_out: '#e67e22',
            custom: '#9b59b6',
          };
          const modeColor = modeColors[currentMode];
          const modeIcons = {
            normal: '⚖️',
            hardcore: '💀',
            shields_out: '⚔️',
            custom: '🎛️',
          };
          
          return (
            <div style={{
              marginTop: '8px',
              padding: '16px 24px',
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              borderRadius: '16px',
              border: `2px solid ${modeColor}`,
              textAlign: 'center',
            }}>
              <div style={{ 
                color: modeColor, 
                fontSize: '18px', 
                fontWeight: 'bold',
                marginBottom: '8px',
              }}>
                {modeIcons[currentMode]} {GAME_MODE_PRESETS[currentMode].name}
              </div>
              <div style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '11px', marginBottom: '6px' }}>
                {GAME_MODE_PRESETS[currentMode].description}
              </div>
              <div style={{ color: '#ff6b35', fontSize: '11px' }}>
                {customRules.startingBeans} beans | {customRules.startingHandSize} cards | {customRules.actionsPerTurn} actions | 
                {customRules.enableGhostMode ? ' Ghosts ON' : ' Ghosts OFF'} |
                {' '}{Object.values(customRules.cardCounts).reduce((a, b) => a + b, 0)} cards
              </div>
            </div>
          );
        })()}

        <button
          onClick={() => setShowRulesPanel(true)}
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            border: '2px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '12px',
            padding: '12px 28px',
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
          }}
        >
          ⚙️ Change Mode & Rules
        </button>
        
        <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
          {[2, 3, 4, 5].map(count => (
            <button
              key={count}
              onClick={() => startGame(count)}
              style={{
                background: 'linear-gradient(145deg, #ff6b35, #e55a2b)',
                border: 'none',
                borderRadius: '12px',
                padding: '16px 32px',
                color: 'white',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: '0 4px 15px rgba(255, 107, 53, 0.4)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 53, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 107, 53, 0.4)';
              }}
            >
              {count} Players
            </button>
          ))}
        </div>
      </div>
    );
  }

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const localPlayer = isOnline && currentUserId
    ? gameState.players.find(p => p.id === currentUserId) || gameState.players[0]
    : gameState.players.find(p => p.isHuman)!;
  const opponents = gameState.players.filter(p => p.id !== localPlayer.id);
  const isLocalPlayerTurn = currentPlayer.id === localPlayer.id;

  if (gameState.phase === 'gameOver' && gameState.winner) {
    const isWinner = gameState.winner.id === localPlayer.id;
    return (
      <div style={{
        height: '100vh',
        background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
        overflow: 'hidden',
      }}>
        <Confetti show={true} />
        <BeanExplosion active={isWinner} />
        <div style={{ fontSize: '100px' }}>
          {isWinner ? '🏆' : '😢'}
        </div>
        <h1 style={{ 
          fontSize: '52px', 
          color: isWinner ? '#ff6b35' : '#fff',
          textShadow: '0 4px 20px rgba(255, 107, 53, 0.4)',
          margin: 0,
          fontWeight: 'bold',
        }}>
          {isWinner ? 'Victory!' : `${gameState.winner.name} Wins!`}
        </h1>
        <p style={{ 
          color: 'rgba(255, 255, 255, 0.7)',
          fontSize: '20px',
          margin: 0,
        }}>
          Final Bean Count: <span style={{ color: '#ff6b35', fontWeight: 'bold' }}>{gameState.winner.beans}</span>
        </p>
        {user && (
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {isWinner && coinsEarned > 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'rgba(255, 215, 0, 0.15)',
                padding: '14px 28px',
                borderRadius: '50px',
                border: '2px solid rgba(255, 215, 0, 0.4)',
                animation: 'pulse 1.5s infinite',
              }}>
                <span style={{ fontSize: '28px' }}>🪙</span>
                <span style={{ 
                  color: '#ffd700', 
                  fontWeight: 'bold', 
                  fontSize: '20px',
                  textShadow: '0 2px 10px rgba(255, 215, 0, 0.5)',
                }}>
                  +{coinsEarned} Coins
                </span>
              </div>
            )}
            {eloChange !== 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: eloChange > 0 ? 'rgba(46, 204, 113, 0.15)' : 'rgba(231, 76, 60, 0.15)',
                padding: '14px 28px',
                borderRadius: '50px',
                border: `2px solid ${eloChange > 0 ? 'rgba(46, 204, 113, 0.4)' : 'rgba(231, 76, 60, 0.4)'}`,
                animation: 'pulse 1.5s infinite',
              }}>
                <span style={{ fontSize: '28px' }}>{eloChange > 0 ? '📈' : '📉'}</span>
                <span style={{ 
                  color: eloChange > 0 ? '#2ecc71' : '#e74c3c', 
                  fontWeight: 'bold', 
                  fontSize: '20px',
                  textShadow: `0 2px 10px ${eloChange > 0 ? 'rgba(46, 204, 113, 0.5)' : 'rgba(231, 76, 60, 0.5)'}`,
                }}>
                  {eloChange > 0 ? '+' : ''}{eloChange} ELO
                </span>
              </div>
            )}
          </div>
        )}
        <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
          <button
            onClick={() => {
              setWinRecorded(false);
              setCoinsEarned(0);
              setEloChange(0);
              playRandomGameMusic();
              initializeGame(gameState.players.length, customRules);
            }}
            style={{
              background: 'linear-gradient(145deg, #ff6b35, #e55a2b)',
              border: 'none',
              borderRadius: '12px',
              padding: '16px 40px',
              color: 'white',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              boxShadow: '0 4px 15px rgba(255, 107, 53, 0.4)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 53, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(255, 107, 53, 0.4)';
            }}
          >
            Play Again
          </button>
          {onExit && (
            <button
              onClick={() => {
                playMusic('mainMenu');
                onExit();
              }}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '2px solid rgba(255,255,255,0.2)',
                borderRadius: '12px',
                padding: '16px 40px',
                color: 'white',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
              }}
            >
              Main Menu
            </button>
          )}
        </div>
      </div>
    );
  }

  const getScreenEffectStyle = (): React.CSSProperties => {
    if (!screenEffect) return {};
    
    switch (screenEffect) {
      case 'invert':
        return { filter: 'invert(1)', transition: 'filter 0.3s' };
      case 'flip':
        return { transform: 'rotate(180deg)', transition: 'transform 0.5s' };
      case 'shake':
        return { animation: 'screenShake 0.5s ease-in-out infinite' };
      case 'blur':
        return { filter: 'blur(3px)', transition: 'filter 0.3s' };
      case 'hueRotate':
        return { filter: 'hue-rotate(180deg)', transition: 'filter 0.3s' };
      case 'grayscale':
        return { filter: 'grayscale(1)', transition: 'filter 0.3s' };
      case 'sepia':
        return { filter: 'sepia(1)', transition: 'filter 0.3s' };
      case 'contrast':
        return { filter: 'contrast(2)', transition: 'filter 0.3s' };
      case 'saturate':
        return { filter: 'saturate(3)', transition: 'filter 0.3s' };
      case 'pixelate':
        return { filter: 'blur(1px) contrast(1.5)', imageRendering: 'pixelated' as any, transition: 'filter 0.3s' };
      default:
        return {};
    }
  };

  const isSuddenDeath = gameState.phase === 'suddenDeath';

  return (
    <div style={{
      height: '100vh',
      background: isSuddenDeath 
        ? 'linear-gradient(180deg, #2e1a1a 0%, #3e1616 50%, #601010 100%)'
        : 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      position: 'relative',
      transition: 'background 1s ease',
      ...getScreenEffectStyle(),
    }}>
      <Confetti show={showConfetti} />

      {!isMobile && (
        <button
          onClick={toggleRenderMode}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 100,
            background: is3D ? 'linear-gradient(145deg, #9b59b6, #8e44ad)' : 'rgba(255, 255, 255, 0.1)',
            border: is3D ? 'none' : '2px solid rgba(255, 255, 255, 0.2)',
            borderRadius: 8,
            padding: '8px 16px',
            color: 'white',
            fontSize: 12,
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'all 0.2s',
          }}
        >
          {is3D ? '🎮 3D Mode' : '📐 2D Mode'}
        </button>
      )}

      {is3D && !isMobile && gameState.phase !== 'suddenDeath' && (
        <ErrorBoundary fallback={
          <div style={{
            position: 'absolute',
            top: 60,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(231, 76, 60, 0.9)',
            padding: '12px 20px',
            borderRadius: 8,
            color: 'white',
            fontSize: 14,
            zIndex: 100,
          }}>
            3D mode unavailable - falling back to 2D
          </div>
        }>
          <Suspense fallback={
            <div style={{ 
              position: 'absolute', 
              inset: 0, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              fontSize: 18,
              zIndex: 1,
            }}>
              Loading 3D...
            </div>
          }>
            <div style={{ 
              position: 'absolute', 
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 200,
              zIndex: 1,
            }}>
              <Game3DScene
                gameState={gameState}
                selectedCardId={selectedCardId}
                onCardClick={(cardId) => setSelectedCardId(cardId === selectedCardId ? null : cardId)}
                canPlayCard={canPlayCard}
                currentUserId={currentUserId}
                isOnline={isOnline}
              />
            </div>
          </Suspense>
        </ErrorBoundary>
      )}
      
      {localPlayer.activeEffects && localPlayer.activeEffects.length > 0 && (
        <EffectStatusBar activeEffects={localPlayer.activeEffects} />
      )}

      {gameState.phase === 'suddenDeath' && (
        <SuddenDeath
          players={gameState.players}
          localPlayerId={isOnline ? currentUserId : undefined}
          suddenDeathHands={suddenDeathHands}
          selectedCard={selectedSuddenDeathCard}
          suddenDeathPlays={suddenDeathPlays}
          onSelectCard={selectSuddenDeathCard}
          onPlayCard={playSuddenDeathCard}
          onReveal={revealSuddenDeathCards}
        />
      )}

      {animatingCard && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 1000,
        }}>
          <div style={{
            position: 'relative',
            perspective: '1000px',
          }}>
            <div style={{
              width: '120px',
              height: '160px',
              background: animatingCard.card.type === 'wildcard' 
                ? 'linear-gradient(135deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #4b0082, #9400d3)'
                : `linear-gradient(145deg, ${
                    animatingCard.card.type === 'attack' ? '#c0392b, #e74c3c' :
                    animatingCard.card.type === 'steal' ? '#d35400, #e67e22' :
                    animatingCard.card.type === 'healing' ? '#27ae60, #2ecc71' :
                    animatingCard.card.type === 'defense' ? '#2980b9, #3498db' :
                    '#8e44ad, #9b59b6'
                  })`,
              backgroundSize: animatingCard.card.type === 'wildcard' ? '400% 400%' : 'auto',
              borderRadius: '12px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5), 0 0 60px rgba(255, 107, 53, 0.4)',
              animation: 'cardFlyUp 1s ease-out forwards',
              transformStyle: 'preserve-3d',
            }}>
              <div style={{
                fontSize: '48px',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
              }}>
                {animatingCard.card.emoji}
              </div>
              <div style={{
                fontSize: '12px',
                fontWeight: 'bold',
                color: 'white',
                textAlign: 'center',
                textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                padding: '0 8px',
              }}>
                {animatingCard.card.name}
              </div>
            </div>

            {animatingCard.particles.map((particle) => (
              <div
                key={particle.id}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: '16px',
                  height: '16px',
                  background: particle.color,
                  borderRadius: '50%',
                  boxShadow: `0 0 10px ${particle.color}, 0 0 20px ${particle.color}`,
                  animation: 'particleExplode 0.6s ease-out forwards',
                  animationDelay: '0.5s',
                  opacity: 0,
                  transform: `translate(${particle.x}px, ${particle.y}px)`,
                }}
              />
            ))}

            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '200px',
              height: '200px',
              background: 'radial-gradient(circle, rgba(255, 107, 53, 0.6) 0%, transparent 70%)',
              borderRadius: '50%',
              animation: 'cardExplode 0.5s ease-out forwards',
              animationDelay: '0.6s',
              opacity: 0,
            }} />
          </div>
        </div>
      )}
      
      {(targetSelection || pendingCardPlay) && (
        <TargetSelector
          card={pendingCardPlay?.card || targetSelection?.card}
          validTargets={pendingCardPlay 
            ? gameState.players.filter(p => 
                p.id !== currentUserId && 
                p.status !== 'eliminated' &&
                (pendingCardPlay.card.effect?.steal ? p.beans > 0 : true)
              )
            : targetSelection?.validTargets || []
          }
          onSelect={handleSelectTarget}
          onCancel={() => {
            if (pendingCardPlay) {
              setPendingCardPlay(null);
            } else {
              cancelTargetSelection();
            }
          }}
        />
      )}

      {defensePrompt && (
        <DefensePrompt
          attacker={defensePrompt.attacker}
          target={defensePrompt.target}
          attackCard={defensePrompt.attackCard}
          defenseCards={defensePrompt.defenseCards}
          onDefend={handleDefenseCard}
          onSkip={handleSkipDefense}
        />
      )}

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: isMobile ? '8px 12px' : '12px 20px',
        background: 'rgba(0, 0, 0, 0.3)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        flexShrink: 0,
        flexWrap: isMobile ? 'wrap' : 'nowrap',
        gap: isMobile ? '8px' : '0',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? '8px' : '16px' }}>
          <div style={{ 
            color: '#ff6b35', 
            fontSize: isMobile ? '16px' : '20px', 
            fontWeight: 'bold',
            letterSpacing: '1px',
          }}>
            {isMobile ? '🫘' : '🫘 Bean Blast'}
          </div>
          <div style={{ 
            color: 'rgba(255, 255, 255, 0.5)', 
            fontSize: isMobile ? '11px' : '13px',
            padding: isMobile ? '3px 8px' : '4px 12px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
          }}>
            Turn {gameState.turnNumber}
          </div>
        </div>
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
        }}>
          <div style={{ 
            color: isLocalPlayerTurn ? '#ff6b35' : 'rgba(255, 255, 255, 0.7)', 
            fontSize: '14px',
            fontWeight: isLocalPlayerTurn ? 'bold' : 'normal',
          }}>
            {isLocalPlayerTurn ? "Your Turn" : `${currentPlayer.name}'s Turn`}
          </div>
          <div style={{ 
            color: 'rgba(255, 255, 255, 0.5)', 
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '1px',
          }}>
            {gameState.phase}
          </div>
          {isLocalPlayerTurn && (
            <div style={{ 
              color: '#ffd93d', 
              fontSize: '14px',
              fontWeight: 'bold',
              background: 'rgba(255, 217, 61, 0.15)',
              padding: '6px 14px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 217, 61, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              {gameState.actionsRemaining}
              <img src={actionsIcon} alt="Actions" style={{ width: '16px', height: '16px', filter: 'brightness(0) saturate(100%) invert(89%) sepia(36%) saturate(1016%) hue-rotate(358deg) brightness(103%) contrast(106%)' }} />
            </div>
          )}
        </div>
      </div>

      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: isMobile ? '8px' : '16px',
        gap: isMobile ? '8px' : '12px',
        minHeight: 0,
        paddingBottom: isMobile ? '80px' : '16px',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: isMobile ? '6px' : '12px',
          flexWrap: 'wrap',
          flexShrink: 0,
        }}>
          {opponents.map(opponent => (
            <PlayerArea
              key={opponent.id}
              player={opponent}
              isCurrentPlayer={currentPlayer.id === opponent.id}
              floatingTexts={floatingTexts}
              totalPlayers={gameState.players.length}
            />
          ))}
        </div>

        <div style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: isMobile ? '16px' : '32px',
          minHeight: 0,
          flexWrap: isMobile ? 'wrap' : 'nowrap',
        }}>
          <div style={{ position: 'relative' }}>
            <BeanContainer 
              type="can" 
              beans={gameState.can} 
              label="The Can" 
              size="medium" 
              shake={floatingTexts.some(f => f.playerId === 'can')}
            />
            {floatingTexts.filter(f => f.playerId === 'can').map(float => (
              <div
                key={float.id}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  color: float.color,
                  fontSize: '18px',
                  fontWeight: 'bold',
                  textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                  animation: 'floatUp 1.5s ease-out forwards',
                  pointerEvents: 'none',
                  zIndex: 100,
                  whiteSpace: 'nowrap',
                }}
              >
                {float.text}
              </div>
            ))}
          </div>
          <BeanContainer type="pot" beans={gameState.pot} label="The Pot" size="large" />
        </div>

      </div>

      <div style={{
        background: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '20px 20px 32px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          width: '100%',
        }}>
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            minWidth: 0,
          }}>
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}>
              <div style={{ 
                color: 'rgba(255, 255, 255, 0.6)', 
                fontSize: '12px',
                textTransform: 'uppercase',
                letterSpacing: '2px',
              }}>
                Your Hand
              </div>
              <div style={{
                color: '#ff6b35',
                fontSize: '13px',
                fontWeight: 'bold',
                background: 'rgba(255, 107, 53, 0.15)',
                padding: '4px 12px',
                borderRadius: '12px',
              }}>
                {localPlayer.hand.length} cards
              </div>
            </div>
            
            <div style={{
              position: 'relative',
              height: '200px',
              width: '100%',
              maxWidth: '650px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-end',
            }}>
              {localPlayer.hand.map((card, index) => {
                const isCardDisabled = !isLocalPlayerTurn || 
                  gameState.phase !== 'action' || 
                  gameState.actionsRemaining < card.actionCost ||
                  !canPlayCard(localPlayer, card);
                
                const shouldFlip = discardMode || (isLocalPlayerTurn ? true : isPeeking);
                const isSelectedForDiscard = discardMode && selectedCardId === card.id;
                
                return (
                  <Card
                    key={card.id}
                    card={card}
                    index={index}
                    totalCards={localPlayer.hand.length}
                    isFlipped={shouldFlip}
                    isSelected={selectedCardId === card.id}
                    disabled={false}
                    onClick={() => {
                      if (discardMode && isLocalPlayerTurn && gameState.phase === 'action') {
                        handleDiscardCard(card.id);
                      } else {
                        if (selectedCardId === card.id) {
                          setSelectedCardId(null);
                        } else {
                          setSelectedCardId(card.id);
                        }
                      }
                    }}
                    isDiscardTarget={isSelectedForDiscard}
                    skinStyle={equippedSkin}
                    activeEffects={localPlayer.activeEffects?.map(e => e.type)}
                  />
                );
              })}
              
              {discardingCard && (
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none',
                  zIndex: 100,
                }}>
                  {discardingCard.pieces.map(piece => (
                    <div
                      key={piece.id}
                      style={{
                        position: 'absolute',
                        width: '40px',
                        height: '50px',
                        background: `linear-gradient(135deg, ${
                          discardingCard.card.type === 'attack' ? '#e74c3c' :
                          discardingCard.card.type === 'defense' ? '#3498db' :
                          discardingCard.card.type === 'healing' ? '#2ecc71' :
                          discardingCard.card.type === 'steal' ? '#9b59b6' :
                          discardingCard.card.type === 'special' ? '#f39c12' : '#ff6b35'
                        }, rgba(0,0,0,0.3))`,
                        borderRadius: '4px',
                        animation: 'cardShatter 0.8s ease-out forwards',
                        transform: `translate(${piece.x}px, ${piece.y}px) rotate(${piece.rotation}deg)`,
                        opacity: 0,
                        boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div style={{
            flexShrink: 0,
            width: '100px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}>
            {floatingTexts.filter(f => f.playerId === localPlayer.id).map(float => (
              <div
                key={float.id}
                style={{
                  position: 'absolute',
                  top: '-20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '22px',
                  fontWeight: 'bold',
                  color: float.color,
                  textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                  animation: 'floatUp 1.5s ease-out forwards',
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                {float.text}
              </div>
            ))}
            <BeanContainer 
              type="plate" 
              beans={localPlayer.beans} 
              label="Your Stash" 
              size="small" 
            />
            {localPlayer.status === 'ghost' && (
              <div style={{ 
                fontSize: '10px', 
                color: '#a78bfa', 
                marginTop: '4px',
                fontWeight: 'bold',
              }}>
                👻 GHOST
              </div>
            )}
          </div>
          
          <div style={{
            flexShrink: 0,
            width: '180px',
          }}>
            <GameLog logs={gameLogs} />
          </div>

          <div style={{
            flexShrink: 0,
            width: '220px',
            height: '220px',
          }}>
            <ChatPanel
              messages={chatMessages}
              onSendMessage={sendChatMessage}
              currentPlayerId={isOnline ? currentUserId! : 'player'}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginRight: 'auto', marginLeft: '20px' }}>
          {isLocalPlayerTurn && gameState.phase === 'draw' && (
            <button
              onClick={() => {
                handleDrawCard();
                setSelectedCardId(null);
              }}
              title="Draw Card"
              style={{
                background: 'linear-gradient(145deg, #3498db, #2980b9)',
                border: 'none',
                borderRadius: '10px',
                padding: '8px 12px',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(52, 152, 219, 0.4)',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(52, 152, 219, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(52, 152, 219, 0.4)';
              }}
            >
              <img src={drawCardIcon} alt="Draw" style={{ width: '28px', height: '28px', filter: 'brightness(0) invert(1)' }} />
            </button>
          )}
          
          {isLocalPlayerTurn && gameState.phase === 'action' && (
            <>
              {(() => {
                const selectedCard = localPlayer.hand.find(c => c.id === selectedCardId);
                const canPlay = selectedCard && 
                  gameState.actionsRemaining >= selectedCard.actionCost &&
                  canPlayCard(localPlayer, selectedCard);
                
                return (
                  <button
                    onClick={() => {
                      if (selectedCard && canPlay) {
                        handlePlayCard(selectedCard.id);
                        setSelectedCardId(null);
                      }
                    }}
                    disabled={!canPlay}
                    title={selectedCard ? `Play ${selectedCard.name}` : 'Select a Card'}
                    style={{
                      background: canPlay 
                        ? 'linear-gradient(145deg, #27ae60, #1e8449)'
                        : 'linear-gradient(145deg, #4a5568, #2d3748)',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      cursor: canPlay ? 'pointer' : 'not-allowed',
                      boxShadow: canPlay 
                        ? '0 4px 15px rgba(39, 174, 96, 0.4)'
                        : '0 4px 15px rgba(0, 0, 0, 0.2)',
                      transition: 'all 0.2s',
                      opacity: canPlay ? 1 : 0.6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    onMouseEnter={(e) => {
                      if (canPlay) {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 6px 20px rgba(39, 174, 96, 0.5)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = canPlay 
                        ? '0 4px 15px rgba(39, 174, 96, 0.4)'
                        : '0 4px 15px rgba(0, 0, 0, 0.2)';
                    }}
                  >
                    <img src={playCardIcon} alt="Play" style={{ width: '28px', height: '28px', filter: 'brightness(0) invert(1)' }} />
                  </button>
                );
              })()}
              
              <button
                onClick={() => {
                  playSound('buttonClick');
                  setDiscardMode(!discardMode);
                  if (!discardMode) {
                    setSelectedCardId(null);
                  }
                }}
                title={discardMode ? "Cancel Discard" : "Discard Card"}
                style={{
                  background: discardMode 
                    ? 'linear-gradient(145deg, #9b59b6, #8e44ad)'
                    : 'linear-gradient(145deg, #95a5a6, #7f8c8d)',
                  border: discardMode ? '2px solid #fff' : 'none',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  boxShadow: discardMode 
                    ? '0 4px 15px rgba(155, 89, 182, 0.5)'
                    : '0 4px 15px rgba(0, 0, 0, 0.2)',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <img src={discardIcon} alt="Discard" style={{ width: '28px', height: '28px', filter: 'brightness(0) invert(1)' }} />
              </button>
              
              <button
                onClick={() => {
                  handleEndTurn();
                  setSelectedCardId(null);
                  setDiscardMode(false);
                }}
                title="End Turn"
                style={{
                  background: 'linear-gradient(145deg, #e74c3c, #c0392b)',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 12px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(231, 76, 60, 0.4)',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(231, 76, 60, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(231, 76, 60, 0.4)';
                }}
              >
                <img src={endTurnIcon} alt="End Turn" style={{ width: '28px', height: '28px', filter: 'brightness(0) invert(1)' }} />
              </button>
            </>
          )}
          
          {!isLocalPlayerTurn && gameState.phase !== 'gameOver' && (
            <button
              onClick={() => {
                playSound('buttonClick');
                setIsPeeking(!isPeeking);
              }}
              title={isPeeking ? "Hide Cards" : "Peek at Cards"}
              style={{
                background: isPeeking 
                  ? 'linear-gradient(145deg, #3498db, #2980b9)'
                  : 'linear-gradient(145deg, #34495e, #2c3e50)',
                border: isPeeking ? '2px solid #fff' : 'none',
                borderRadius: '10px',
                padding: '8px 12px',
                cursor: 'pointer',
                boxShadow: isPeeking 
                  ? '0 4px 15px rgba(52, 152, 219, 0.5)'
                  : '0 4px 15px rgba(0, 0, 0, 0.2)',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <img src={flipcardIcon} alt="Peek" style={{ width: '28px', height: '28px', filter: 'brightness(0) invert(1)' }} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
