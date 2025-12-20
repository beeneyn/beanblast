import { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions, Modal } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Colors } from '../constants/Colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { GameState, Player, Card } from '@bean-blast/shared';
import { 
  createInitialGameState, 
  getCurrentPlayer, 
  getValidTargets, 
  canPlayCard, 
  needsTarget, 
  playCard, 
  endTurn,
  GameEvent
} from '../lib/gameEngine';
import { simulateCPUTurn } from '../lib/cpuAI';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = Math.min((width - 60) / 5, 100);

export default function GameScreen() {
  const router = useRouter();
  const { mode, playerCount } = useLocalSearchParams();
  const numPlayers = typeof playerCount === 'string' ? parseInt(playerCount) : 4;
  
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [validTargets, setValidTargets] = useState<Player[]>([]);
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);

  useEffect(() => {
    const initialState = createInitialGameState(numPlayers);
    setGameState(initialState);
  }, [numPlayers]);

  const addEvents = useCallback((events: GameEvent[]) => {
    setEventLog(prev => [...prev.slice(-10), ...events.map(e => e.message)]);
  }, []);

  const handleGameUpdate = useCallback((newState: GameState, events: GameEvent[]) => {
    setGameState(newState);
    addEvents(events);
    
    if (newState.phase === 'gameOver') {
      setTimeout(() => setShowGameOver(true), 500);
    }
  }, [addEvents]);

  const processCPUTurns = useCallback(async (state: GameState) => {
    let currentState = state;
    
    while (currentState.phase !== 'gameOver') {
      const currentPlayer = getCurrentPlayer(currentState);
      
      if (currentPlayer.isHuman) {
        break;
      }
      
      setIsProcessing(true);
      currentState = await simulateCPUTurn(currentState, handleGameUpdate, 800);
      setIsProcessing(false);
    }
    
    return currentState;
  }, [handleGameUpdate]);

  useEffect(() => {
    if (gameState && !isProcessing) {
      const currentPlayer = getCurrentPlayer(gameState);
      if (!currentPlayer.isHuman && gameState.phase !== 'gameOver') {
        processCPUTurns(gameState);
      }
    }
  }, [gameState?.currentPlayerIndex]);

  const handleCardPress = (card: Card) => {
    if (isProcessing || !gameState) return;
    
    const currentPlayer = getCurrentPlayer(gameState);
    if (!currentPlayer.isHuman) return;
    
    if (selectedCard?.id === card.id) {
      setSelectedCard(null);
    } else if (canPlayCard(gameState, card)) {
      setSelectedCard(card);
    }
  };

  const handlePlayCard = () => {
    if (!selectedCard || !gameState) return;
    
    if (needsTarget(selectedCard)) {
      const targets = getValidTargets(gameState, selectedCard);
      if (targets.length > 0) {
        setValidTargets(targets);
        setShowTargetModal(true);
      }
    } else {
      executeCardPlay(selectedCard.id);
    }
  };

  const executeCardPlay = (cardId: string, targetId?: string) => {
    if (!gameState) return;
    
    const { newState, events } = playCard(gameState, cardId, targetId);
    handleGameUpdate(newState, events);
    setSelectedCard(null);
    setShowTargetModal(false);
    
    if (newState.actionsRemaining === 0 && newState.phase !== 'gameOver') {
      setTimeout(() => {
        const { newState: endState, events: endEvents } = endTurn(newState);
        handleGameUpdate(endState, endEvents);
      }, 500);
    }
  };

  const handleTargetSelect = (target: Player) => {
    if (selectedCard) {
      executeCardPlay(selectedCard.id, target.id);
    }
  };

  const handleEndTurn = () => {
    if (!gameState || isProcessing) return;
    
    const { newState, events } = endTurn(gameState);
    handleGameUpdate(newState, events);
    setSelectedCard(null);
  };

  const handleNewGame = () => {
    const initialState = createInitialGameState(numPlayers);
    setGameState(initialState);
    setEventLog([]);
    setShowGameOver(false);
    setSelectedCard(null);
  };

  const handleExit = () => {
    router.back();
  };

  if (!gameState) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading game...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentPlayer = getCurrentPlayer(gameState);
  const humanPlayer = gameState.players.find(p => p.isHuman)!;
  const opponents = gameState.players.filter(p => !p.isHuman);
  const isMyTurn = currentPlayer.isHuman && !isProcessing;

  return (
    <LinearGradient
      colors={[Colors.backgroundGradientStart, Colors.backgroundGradientMid, Colors.backgroundGradientEnd]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleExit}>
          <Text style={styles.backButtonText}>← Exit</Text>
        </TouchableOpacity>
        <View style={styles.turnInfo}>
          <Text style={styles.turnText}>Turn {gameState.turn}</Text>
          <Text style={[styles.currentPlayerText, isMyTurn && styles.yourTurnText]}>
            {isMyTurn ? 'Your Turn!' : `${currentPlayer.name}'s Turn`}
          </Text>
          <Text style={styles.actionsText}>{gameState.actionsRemaining} Actions</Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <View style={styles.opponentsRow}>
          {opponents.map((opponent) => (
            <View 
              key={opponent.id} 
              style={[
                styles.opponentCard,
                opponent.status === 'ghost' && styles.ghostPlayer,
                opponent.status === 'eliminated' && styles.eliminatedPlayer,
                opponent.id === currentPlayer.id && styles.activePlayer
              ]}
            >
              <Text style={styles.opponentEmoji}>
                {opponent.status === 'ghost' ? '👻' : opponent.status === 'eliminated' ? '💀' : opponent.avatar}
              </Text>
              <Text style={styles.opponentName}>{opponent.name}</Text>
              <View style={styles.opponentBeans}>
                <Text style={styles.beanText}>🫘 {opponent.beans}</Text>
              </View>
              <Text style={styles.cardCountText}>🃏 {opponent.hand.length}</Text>
            </View>
          ))}
        </View>

        <View style={styles.centerArea}>
          <View style={styles.potContainer}>
            <Text style={styles.potEmoji}>🍯</Text>
            <Text style={styles.potLabel}>The Pot</Text>
            <Text style={styles.potValue}>{gameState.jackpot}</Text>
          </View>
          <View style={styles.canContainer}>
            <Text style={styles.canEmoji}>🥫</Text>
            <Text style={styles.canLabel}>The Can</Text>
            <Text style={styles.canValue}>{gameState.can}</Text>
          </View>
        </View>

        <View style={styles.eventLogContainer}>
          <ScrollView style={styles.eventLog} showsVerticalScrollIndicator={false}>
            {eventLog.slice(-3).map((event, i) => (
              <Text key={i} style={styles.eventText}>{event}</Text>
            ))}
          </ScrollView>
        </View>

        <View style={styles.playerArea}>
          <View style={[
            styles.playerStats,
            humanPlayer.status === 'ghost' && styles.ghostPlayer,
            humanPlayer.status === 'eliminated' && styles.eliminatedPlayer
          ]}>
            <Text style={styles.playerEmoji}>
              {humanPlayer.status === 'ghost' ? '👻' : humanPlayer.status === 'eliminated' ? '💀' : humanPlayer.avatar}
            </Text>
            <View style={styles.statsColumn}>
              <Text style={styles.playerName}>You</Text>
              <View style={styles.beansDisplay}>
                <Text style={styles.beansText}>🫘 {humanPlayer.beans}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.handContainer}>
        <Text style={styles.handLabel}>Your Hand ({humanPlayer.hand.length} cards)</Text>
        <View style={styles.fanContainer}>
          {humanPlayer.hand.map((card, index) => {
            const playable = isMyTurn && canPlayCard(gameState, card);
            const isSelected = selectedCard?.id === card.id;
            const totalCards = humanPlayer.hand.length;
            const middleIndex = (totalCards - 1) / 2;
            const offsetFromMiddle = index - middleIndex;
            const rotationAngle = offsetFromMiddle * 8;
            const verticalOffset = Math.abs(offsetFromMiddle) * 8;
            const horizontalOffset = offsetFromMiddle * (CARD_WIDTH * 0.65);
            const isRainbow = card.color === 'rainbow' || card.type === 'wildcard';
            
            if (isRainbow) {
              return (
                <View
                  key={card.id}
                  style={[
                    styles.fanCard,
                    { 
                      transform: [
                        { translateX: horizontalOffset },
                        { translateY: isSelected ? -30 : verticalOffset },
                        { rotate: isSelected ? '0deg' : `${rotationAngle}deg` }
                      ],
                      zIndex: isSelected ? 100 : index,
                      overflow: 'hidden',
                    },
                    isSelected && styles.cardSelected,
                    !playable && styles.cardDisabled
                  ]}
                >
                  <TouchableOpacity
                    style={styles.rainbowCardTouchable}
                    onPress={() => handleCardPress(card)}
                    disabled={!isMyTurn}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff', '#5f27cd']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.rainbowGradient}
                    >
                      <Text style={styles.cardEmoji}>{card.emoji}</Text>
                      <Text style={[styles.cardName, styles.rainbowCardName]} numberOfLines={2}>{card.name}</Text>
                      <Text style={[styles.cardCost, styles.rainbowCardCost]}>{card.actionCost} AP</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              );
            }
            
            return (
              <TouchableOpacity
                key={card.id}
                style={[
                  styles.fanCard,
                  { 
                    backgroundColor: card.color,
                    transform: [
                      { translateX: horizontalOffset },
                      { translateY: isSelected ? -30 : verticalOffset },
                      { rotate: isSelected ? '0deg' : `${rotationAngle}deg` }
                    ],
                    zIndex: isSelected ? 100 : index,
                  },
                  isSelected && styles.cardSelected,
                  !playable && styles.cardDisabled
                ]}
                onPress={() => handleCardPress(card)}
                disabled={!isMyTurn}
              >
                <Text style={styles.cardEmoji}>{card.emoji}</Text>
                <Text style={styles.cardName} numberOfLines={2}>{card.name}</Text>
                <Text style={styles.cardCost}>{card.actionCost} AP</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.actionBar}>
        {selectedCard && isMyTurn && (
          <TouchableOpacity style={styles.playButton} onPress={handlePlayCard}>
            <Text style={styles.playButtonText}>Play {selectedCard.name}</Text>
          </TouchableOpacity>
        )}
        {isMyTurn && (
          <TouchableOpacity
            style={[styles.endTurnButton, selectedCard && { flex: 0.5 }]}
            onPress={handleEndTurn}
          >
            <Text style={styles.endTurnText}>End Turn</Text>
          </TouchableOpacity>
        )}
        {!isMyTurn && (
          <View style={styles.waitingContainer}>
            <Text style={styles.waitingText}>
              {isProcessing ? `${currentPlayer.name} is thinking...` : 'Waiting...'}
            </Text>
          </View>
        )}
      </View>

      <Modal visible={showTargetModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Target</Text>
            {validTargets.map((target) => (
              <TouchableOpacity
                key={target.id}
                style={styles.targetButton}
                onPress={() => handleTargetSelect(target)}
              >
                <Text style={styles.targetEmoji}>{target.avatar}</Text>
                <Text style={styles.targetName}>{target.name}</Text>
                <Text style={styles.targetBeans}>🫘 {target.beans}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setShowTargetModal(false);
                setSelectedCard(null);
              }}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={showGameOver} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.gameOverContent}>
            <Text style={styles.gameOverEmoji}>
              {gameState.winner?.isHuman ? '🎉' : '😢'}
            </Text>
            <Text style={styles.gameOverTitle}>
              {gameState.winner?.isHuman ? 'Victory!' : 'Game Over'}
            </Text>
            <Text style={styles.gameOverText}>
              {gameState.winner
                ? `${gameState.winner.name} wins with ${gameState.winner.beans} beans!`
                : "It's a draw!"}
            </Text>
            <TouchableOpacity style={styles.playAgainButton} onPress={handleNewGame}>
              <Text style={styles.playAgainText}>Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.exitButton} onPress={handleExit}>
              <Text style={styles.exitText}>Back to Menu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: Colors.text,
    fontSize: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: Colors.text,
    fontSize: 16,
  },
  turnInfo: {
    alignItems: 'flex-end',
  },
  turnText: {
    color: Colors.accent,
    fontSize: 14,
  },
  currentPlayerText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  yourTurnText: {
    color: Colors.success,
  },
  actionsText: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  gameArea: {
    flex: 1,
    padding: 12,
    gap: 8,
  },
  opponentsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 6,
  },
  opponentCard: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
  },
  ghostPlayer: {
    opacity: 0.6,
    borderColor: '#9b59b6',
  },
  eliminatedPlayer: {
    opacity: 0.3,
  },
  activePlayer: {
    borderColor: Colors.success,
    borderWidth: 2,
  },
  opponentEmoji: {
    fontSize: 24,
  },
  opponentName: {
    color: Colors.text,
    fontSize: 11,
    marginTop: 2,
  },
  opponentBeans: {
    marginTop: 2,
  },
  beanText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: 'bold',
  },
  cardCountText: {
    color: Colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  centerArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30,
  },
  potContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.accent,
    minWidth: 90,
  },
  canContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.surfaceLight,
    minWidth: 90,
  },
  potEmoji: {
    fontSize: 32,
  },
  canEmoji: {
    fontSize: 32,
  },
  potLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },
  canLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },
  potValue: {
    color: Colors.accent,
    fontSize: 20,
    fontWeight: 'bold',
  },
  canValue: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  eventLogContainer: {
    height: 50,
    paddingHorizontal: 8,
  },
  eventLog: {
    flex: 1,
  },
  eventText: {
    color: Colors.textSecondary,
    fontSize: 11,
    textAlign: 'center',
  },
  playerArea: {
    alignItems: 'center',
  },
  playerStats: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  playerEmoji: {
    fontSize: 32,
  },
  statsColumn: {
    gap: 2,
  },
  playerName: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  beansDisplay: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  beansText: {
    color: Colors.accent,
    fontSize: 16,
    fontWeight: 'bold',
  },
  handContainer: {
    backgroundColor: 'rgba(26, 26, 46, 0.8)',
    paddingVertical: 10,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(22, 33, 62, 0.5)',
  },
  handLabel: {
    color: Colors.textSecondary,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 16,
    marginBottom: 6,
  },
  fanContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: CARD_WIDTH * 1.8,
    marginTop: 10,
  },
  fanCard: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    borderRadius: 10,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  cardSelected: {
    borderWidth: 3,
    borderColor: Colors.accent,
  },
  cardDisabled: {
    opacity: 0.5,
  },
  cardEmoji: {
    fontSize: 24,
  },
  cardName: {
    color: Colors.text,
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
  },
  cardCost: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 8,
  },
  rainbowCardTouchable: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  rainbowGradient: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
    borderRadius: 10,
  },
  rainbowCardName: {
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  rainbowCardCost: {
    color: '#fff',
    fontWeight: 'bold',
    marginTop: 2,
  },
  actionBar: {
    flexDirection: 'row',
    padding: 12,
    gap: 10,
    backgroundColor: Colors.primaryDark,
  },
  playButton: {
    flex: 1,
    backgroundColor: Colors.success,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  playButtonText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  endTurnButton: {
    flex: 1,
    backgroundColor: Colors.surfaceLight,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  endTurnText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  waitingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
  },
  waitingText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 300,
  },
  modalTitle: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  targetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  targetEmoji: {
    fontSize: 24,
  },
  targetName: {
    color: Colors.text,
    fontSize: 16,
    flex: 1,
  },
  targetBeans: {
    color: Colors.accent,
    fontSize: 14,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
  gameOverContent: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
  },
  gameOverEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  gameOverTitle: {
    color: Colors.accent,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  gameOverText: {
    color: Colors.text,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  playAgainButton: {
    backgroundColor: Colors.success,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginBottom: 12,
    width: '100%',
  },
  playAgainText: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  exitButton: {
    padding: 12,
  },
  exitText: {
    color: Colors.textSecondary,
    fontSize: 16,
  },
});
