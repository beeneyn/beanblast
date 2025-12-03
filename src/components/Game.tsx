import { useEffect, useState } from 'react';
import { useGameState } from '../hooks/useGameState';
import { Card } from './Card';
import { BeanContainer } from './BeanContainer';
import { PlayerArea } from './PlayerArea';
import { GameLog } from './GameLog';
import { Confetti } from './Confetti';
import { TargetSelector } from './TargetSelector';
import { DefensePrompt } from './DefensePrompt';
import { RulesPanel } from './RulesPanel';
import { RulesConfig, DEFAULT_RULES, GAME_MODE_PRESETS } from '../types/game';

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
  const {
    gameState,
    floatingTexts,
    gameLogs,
    showConfetti,
    targetSelection,
    defensePrompt,
    currentRules,
    initializeGame,
    setOnlineGameState,
    drawCard,
    playCard,
    selectTarget,
    cancelTargetSelection,
    endTurn,
    cpuTurn,
    canPlayCard,
    playDefenseCard,
    skipDefense,
  } = useGameState();

  const [showRulesPanel, setShowRulesPanel] = useState(false);
  const [customRules, setCustomRules] = useState<RulesConfig>(loadSavedRules);

  const handleRulesChange = (newRules: RulesConfig) => {
    setCustomRules(newRules);
    saveRules(newRules);
  };

  const startGame = (playerCount: number) => {
    initializeGame(playerCount, customRules);
  };

  useEffect(() => {
    if (isOnline && initialGameState && !gameState) {
      setOnlineGameState(initialGameState);
    }
  }, [isOnline, initialGameState, gameState, setOnlineGameState]);

  useEffect(() => {
    if (!gameState) return;
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!currentPlayer.isHuman && gameState.phase !== 'gameOver') {
      const timeout = setTimeout(() => cpuTurn(), 600);
      return () => clearTimeout(timeout);
    }
  }, [gameState, cpuTurn]);

  if (!gameState) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #2c1810, #1a0f09)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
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
          color: '#f5deb3',
          textShadow: '0 4px 8px rgba(0,0,0,0.5)',
          margin: 0,
        }}>
          Bean Blast
        </h1>
        <p style={{ 
          color: '#d4a574',
          fontSize: '16px',
          margin: 0,
        }}>
          Battle Royale Card Game
        </p>

        {(() => {
          const modeIcons: Record<string, string> = {
            normal: '🎮',
            hardcore: '💀',
            shields_out: '⚔️',
            custom: '🔧',
          };
          const modeColors: Record<string, string> = {
            normal: '#27ae60',
            hardcore: '#e74c3c',
            shields_out: '#e67e22',
            custom: '#9b59b6',
          };
          const currentMode = customRules.gameMode;
          const modeColor = modeColors[currentMode];
          
          return (
            <div style={{
              marginTop: '8px',
              padding: '16px 24px',
              background: `rgba(${currentMode === 'normal' ? '39, 174, 96' : currentMode === 'hardcore' ? '231, 76, 60' : currentMode === 'shields_out' ? '230, 126, 34' : '155, 89, 182'}, 0.15)`,
              borderRadius: '12px',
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
              <div style={{ color: '#d4a574', fontSize: '11px', marginBottom: '6px' }}>
                {GAME_MODE_PRESETS[currentMode].description}
              </div>
              <div style={{ color: '#f1c40f', fontSize: '11px' }}>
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
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '8px',
            padding: '12px 28px',
            color: '#f5deb3',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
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
                background: 'linear-gradient(145deg, #8b5a2b, #6b3a1b)',
                border: '3px solid #a67c52',
                borderRadius: '12px',
                padding: '16px 32px',
                color: '#f5deb3',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.3)';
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
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #2c1810, #1a0f09)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
        fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      }}>
        <Confetti show={true} />
        <div style={{ fontSize: '80px' }}>
          {gameState.winner.id === localPlayer.id ? '🏆' : '😢'}
        </div>
        <h1 style={{ 
          fontSize: '48px', 
          color: '#f5deb3',
          textShadow: '0 4px 8px rgba(0,0,0,0.5)',
          margin: 0,
        }}>
          {gameState.winner.id === localPlayer.id ? 'You Win!' : `${gameState.winner.name} Wins!`}
        </h1>
        <p style={{ 
          color: '#d4a574',
          fontSize: '18px',
          margin: 0,
        }}>
          Final Bean Count: {gameState.winner.beans}
        </p>
        <button
          onClick={() => initializeGame(gameState.players.length, customRules)}
          style={{
            marginTop: '24px',
            background: 'linear-gradient(145deg, #27ae60, #1e8449)',
            border: '3px solid #2ecc71',
            borderRadius: '12px',
            padding: '16px 32px',
            color: 'white',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: `
        radial-gradient(ellipse at center, #3d2817 0%, #2c1810 50%, #1a0f09 100%)
      `,
      backgroundImage: `
        radial-gradient(ellipse at center, #3d2817 0%, #2c1810 50%, #1a0f09 100%),
        url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")
      `,
      padding: '16px',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
    }}>
      <Confetti show={showConfetti} />
      
      {targetSelection && (
        <TargetSelector
          card={targetSelection.card}
          validTargets={targetSelection.validTargets}
          onSelect={selectTarget}
          onCancel={cancelTargetSelection}
        />
      )}

      {defensePrompt && (
        <DefensePrompt
          attacker={defensePrompt.attacker}
          target={defensePrompt.target}
          attackCard={defensePrompt.attackCard}
          defenseCards={defensePrompt.defenseCards}
          onDefend={playDefenseCard}
          onSkip={skipDefense}
        />
      )}

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 16px',
        background: 'rgba(0, 0, 0, 0.4)',
        borderRadius: '12px',
      }}>
        <div style={{ color: '#f5deb3', fontSize: '14px' }}>
          <strong>Turn {gameState.turnNumber}</strong> - {currentPlayer.name}'s Turn
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ color: '#f5deb3', fontSize: '14px' }}>
            Phase: <strong>{gameState.phase}</strong>
          </span>
          {isLocalPlayerTurn && (
            <span style={{ 
              color: '#f1c40f', 
              fontSize: '14px',
              background: 'rgba(241, 196, 15, 0.2)',
              padding: '4px 8px',
              borderRadius: '8px',
            }}>
              {gameState.actionsRemaining}⚡ Actions
            </span>
          )}
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '16px',
        flexWrap: 'wrap',
      }}>
        {opponents.map(opponent => (
          <PlayerArea
            key={opponent.id}
            player={opponent}
            isCurrentPlayer={currentPlayer.id === opponent.id}
            floatingTexts={floatingTexts}
          />
        ))}
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '40px',
        alignItems: 'center',
        padding: '16px',
      }}>
        <BeanContainer type="can" beans={gameState.can} label="The Can" size="medium" />
        <BeanContainer type="pot" beans={gameState.pot} label="The Pot" size="large" />
        <div style={{ width: '200px' }}>
          <GameLog logs={gameLogs} />
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginTop: '8px',
      }}>
        <PlayerArea
          player={localPlayer}
          isCurrentPlayer={currentPlayer.id === localPlayer.id}
          floatingTexts={floatingTexts}
        />
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
        padding: '16px',
        background: 'rgba(0, 0, 0, 0.3)',
        borderRadius: '16px',
        margin: '0 auto',
        maxWidth: '100%',
      }}>
        <div style={{ 
          color: '#f5deb3', 
          fontSize: '14px',
          fontWeight: 'bold',
        }}>
          Your Hand ({localPlayer.hand.length} cards)
        </div>
        
        <div style={{
          display: 'flex',
          gap: '8px',
          justifyContent: 'center',
          flexWrap: 'wrap',
          padding: '8px',
        }}>
          {localPlayer.hand.map((card, index) => (
            <Card
              key={card.id}
              card={card}
              index={index}
              totalCards={localPlayer.hand.length}
              disabled={
                !isLocalPlayerTurn || 
                gameState.phase !== 'action' || 
                gameState.actionsRemaining < card.actionCost ||
                !canPlayCard(localPlayer, card)
              }
              onClick={() => playCard(card)}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          {isLocalPlayerTurn && gameState.phase === 'draw' && (
            <button
              onClick={drawCard}
              style={{
                background: 'linear-gradient(145deg, #3498db, #2980b9)',
                border: '3px solid #5dade2',
                borderRadius: '12px',
                padding: '12px 24px',
                color: 'white',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
              }}
            >
              Draw Card
            </button>
          )}
          
          {isLocalPlayerTurn && gameState.phase === 'action' && (
            <button
              onClick={endTurn}
              style={{
                background: 'linear-gradient(145deg, #e74c3c, #c0392b)',
                border: '3px solid #ec7063',
                borderRadius: '12px',
                padding: '12px 24px',
                color: 'white',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 4px 8px rgba(0,0,0,0.3)',
              }}
            >
              End Turn
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
