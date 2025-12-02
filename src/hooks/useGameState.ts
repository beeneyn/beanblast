import { useState, useCallback } from 'react';
import { GameState, Player, Card, FloatingText, GameLog } from '../types/game';
import { createDeck, canGhostPlay, shuffleDeck } from '../data/cards';

const STARTING_BEANS = 10;
const STARTING_HAND_SIZE = 5;
const CAN_STARTING_BEANS = 50;

const PLAYER_AVATARS = ['🧑', '🤖', '👽', '🦊', '🐼'];

const createPlayer = (id: string, name: string, isHuman: boolean, index: number): Player => ({
  id,
  name,
  beans: STARTING_BEANS,
  hand: [],
  status: 'alive',
  isHuman,
  avatar: PLAYER_AVATARS[index % PLAYER_AVATARS.length],
});

const drawCards = (deck: Card[], count: number): { drawn: Card[]; remaining: Card[] } => {
  const drawn = deck.slice(0, count);
  const remaining = deck.slice(count);
  return { drawn, remaining };
};

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [gameLogs, setGameLogs] = useState<GameLog[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [targetSelection, setTargetSelection] = useState<{ card: Card; validTargets: Player[] } | null>(null);

  const addFloatingText = useCallback((text: string, playerId: string, color: string) => {
    const id = `float-${Date.now()}-${Math.random()}`;
    setFloatingTexts(prev => [...prev, { id, text, x: 0, y: 0, color, playerId }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(f => f.id !== id));
    }, 1500);
  }, []);

  const addLog = useCallback((message: string) => {
    setGameLogs(prev => [...prev, { id: `log-${Date.now()}`, message, timestamp: Date.now() }].slice(-50));
  }, []);

  const triggerConfetti = useCallback(() => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  }, []);

  const initializeGame = useCallback((playerCount: number) => {
    let deck = createDeck();
    const players: Player[] = [];
    
    players.push(createPlayer('player-0', 'You', true, 0));
    for (let i = 1; i < playerCount; i++) {
      players.push(createPlayer(`cpu-${i}`, `CPU ${i}`, false, i));
    }

    for (const player of players) {
      const { drawn, remaining } = drawCards(deck, STARTING_HAND_SIZE);
      player.hand = drawn;
      deck = remaining;
    }

    setGameState({
      players,
      currentPlayerIndex: 0,
      pot: 0,
      can: CAN_STARTING_BEANS,
      deck,
      discardPile: [],
      phase: 'draw',
      actionsRemaining: 2,
      turnNumber: 1,
      winner: null,
      pendingAttack: null,
    });

    setGameLogs([]);
    addLog('Game started! Each player has 10 beans and 5 cards.');
  }, [addLog]);

  const drawCard = useCallback(() => {
    if (!gameState || gameState.phase !== 'draw') return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    
    let newDeck = gameState.deck;
    let newDiscardPile = gameState.discardPile;
    
    if (newDeck.length === 0) {
      if (newDiscardPile.length === 0) {
        addLog('No cards left to draw!');
        setGameState(prev => prev ? { ...prev, phase: 'action' } : null);
        return;
      }
      newDeck = shuffleDeck(newDiscardPile);
      newDiscardPile = [];
      addLog('Deck reshuffled from discard pile.');
    }

    const { drawn, remaining } = drawCards(newDeck, 1);
    
    const updatedPlayers = gameState.players.map(p => 
      p.id === currentPlayer.id 
        ? { ...p, hand: [...p.hand, ...drawn] }
        : p
    );

    addLog(`${currentPlayer.name} drew a card.`);
    addFloatingText('+1 Card', currentPlayer.id, '#3498db');

    setGameState({
      ...gameState,
      players: updatedPlayers,
      deck: remaining,
      discardPile: newDiscardPile,
      phase: 'action',
    });
  }, [gameState, addLog, addFloatingText]);

  const canPlayCard = useCallback((player: Player, card: Card): boolean => {
    if (player.status === 'ghost') {
      return canGhostPlay(card);
    }
    if (player.status === 'eliminated') return false;
    return true;
  }, []);

  const getValidTargets = useCallback((card: Card): Player[] => {
    if (!gameState) return [];
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    
    if (card.effect.damage || card.effect.steal || card.effect.discardRandom) {
      return gameState.players.filter(p => 
        p.id !== currentPlayer.id && 
        p.status !== 'eliminated' &&
        (card.effect.steal ? p.beans > 0 : true)
      );
    }
    
    return [];
  }, [gameState]);

  const playCard = useCallback((card: Card, targetId?: string) => {
    if (!gameState || gameState.phase !== 'action') return;
    if (gameState.actionsRemaining < card.actionCost) return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!canPlayCard(currentPlayer, card)) return;

    const needsTarget = card.effect.damage || card.effect.steal || card.effect.discardRandom;
    
    if (needsTarget && !targetId) {
      const validTargets = getValidTargets(card);
      if (validTargets.length === 0) {
        addLog('No valid targets for this card!');
        return;
      }
      if (validTargets.length === 1) {
        targetId = validTargets[0].id;
      } else {
        setTargetSelection({ card, validTargets });
        return;
      }
    }

    executeCard(card, targetId);
  }, [gameState, canPlayCard, getValidTargets, addLog]);

  const executeCard = useCallback((card: Card, targetId?: string) => {
    if (!gameState) return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    let newState = { ...gameState };
    let newPlayers = [...gameState.players];
    let newPot = gameState.pot;
    let newCan = gameState.can;
    let newDeck = gameState.deck;
    let newDiscardPile = [...gameState.discardPile, card];

    const playerIndex = newPlayers.findIndex(p => p.id === currentPlayer.id);
    newPlayers[playerIndex] = {
      ...newPlayers[playerIndex],
      hand: newPlayers[playerIndex].hand.filter(c => c.id !== card.id),
    };

    const target = targetId ? newPlayers.find(p => p.id === targetId) : null;
    const targetIndex = target ? newPlayers.findIndex(p => p.id === targetId) : -1;

    addLog(`${currentPlayer.name} played ${card.emoji} ${card.name}!`);

    if (card.effect.damage && target) {
      const damage = card.effect.damage;
      const newBeans = Math.max(0, target.beans - damage);
      const actualDamage = target.beans - newBeans;
      
      newPlayers[targetIndex] = {
        ...newPlayers[targetIndex],
        beans: newBeans,
        status: newBeans === 0 ? (target.status === 'ghost' ? 'eliminated' : 'ghost') : target.status,
      };
      newPot += actualDamage;

      addFloatingText(`-${actualDamage}`, target.id, '#e74c3c');
      addLog(`${target.name} took ${actualDamage} damage!`);

      if (newBeans === 0 && target.status === 'alive') {
        addLog(`${target.name} became a Ghost! 👻`);
      } else if (target.status === 'ghost' && newBeans === 0) {
        addLog(`${target.name} is Double Dead! ☠️`);
      }
    }

    if (card.effect.steal && target) {
      const stealAmount = Math.min(card.effect.steal, target.beans);
      
      newPlayers[targetIndex] = {
        ...newPlayers[targetIndex],
        beans: target.beans - stealAmount,
        status: target.beans - stealAmount === 0 ? 
          (target.status === 'ghost' ? 'eliminated' : 'ghost') : target.status,
      };
      newPlayers[playerIndex] = {
        ...newPlayers[playerIndex],
        beans: newPlayers[playerIndex].beans + stealAmount,
        status: newPlayers[playerIndex].beans + stealAmount > 0 ? 'alive' : newPlayers[playerIndex].status,
      };

      addFloatingText(`-${stealAmount}`, target.id, '#f39c12');
      addFloatingText(`+${stealAmount}`, currentPlayer.id, '#27ae60');
      addLog(`${currentPlayer.name} stole ${stealAmount} bean(s) from ${target.name}!`);

      if (newPlayers[playerIndex].status === 'ghost' && newPlayers[playerIndex].beans > 0) {
        newPlayers[playerIndex].status = 'alive';
        addLog(`${currentPlayer.name} revived from Ghost! 🎉`);
      }
    }

    if (card.effect.heal) {
      const healAmount = Math.min(card.effect.heal, newCan);
      newPlayers[playerIndex] = {
        ...newPlayers[playerIndex],
        beans: newPlayers[playerIndex].beans + healAmount,
      };
      newCan -= healAmount;

      addFloatingText(`+${healAmount}`, currentPlayer.id, '#27ae60');
      addLog(`${currentPlayer.name} healed ${healAmount} beans!`);
    }

    if (card.effect.draw) {
      const { drawn, remaining } = drawCards(newDeck, card.effect.draw);
      newPlayers[playerIndex] = {
        ...newPlayers[playerIndex],
        hand: [...newPlayers[playerIndex].hand, ...drawn],
      };
      newDeck = remaining;

      addFloatingText(`+${drawn.length} Cards`, currentPlayer.id, '#3498db');
      addLog(`${currentPlayer.name} drew ${drawn.length} cards!`);
    }

    if (card.effect.discardRandom && target) {
      const handSize = target.hand.length;
      if (handSize > 0) {
        const randomIndex = Math.floor(Math.random() * handSize);
        const discardedCard = target.hand[randomIndex];
        newPlayers[targetIndex] = {
          ...newPlayers[targetIndex],
          hand: target.hand.filter((_, i) => i !== randomIndex),
        };
        newDiscardPile.push(discardedCard);

        addFloatingText(`-1 Card`, target.id, '#9b59b6');
        addLog(`${target.name} discarded ${discardedCard.name}!`);
      }
    }

    if (card.effect.addToPot) {
      const addAmount = Math.min(card.effect.addToPot, newCan);
      newPot += addAmount;
      newCan -= addAmount;

      addLog(`${addAmount} beans added to The Pot!`);
    }

    if (card.effect.halfBeansToPot) {
      let totalAdded = 0;
      newPlayers = newPlayers.map(p => {
        if (p.status === 'eliminated') return p;
        const loss = Math.floor(p.beans / 2);
        totalAdded += loss;
        const newBeans = p.beans - loss;
        return {
          ...p,
          beans: newBeans,
          status: newBeans === 0 ? (p.status === 'ghost' ? 'eliminated' : 'ghost') : p.status,
        };
      });
      newPot += totalAdded;

      newPlayers.forEach(p => {
        if (p.status !== 'eliminated') {
          addFloatingText(`-${Math.floor(p.beans)}`, p.id, '#8e44ad');
        }
      });
      addLog(`Market Crash! ${totalAdded} beans went to The Pot!`);
    }

    if (card.effect.takeJackpot) {
      const jackpotAmount = newPot;
      newPlayers[playerIndex] = {
        ...newPlayers[playerIndex],
        beans: newPlayers[playerIndex].beans + jackpotAmount,
        status: newPlayers[playerIndex].beans + jackpotAmount > 0 ? 'alive' : newPlayers[playerIndex].status,
      };
      newPot = 0;

      if (jackpotAmount > 0) {
        triggerConfetti();
        addFloatingText(`+${jackpotAmount} JACKPOT!`, currentPlayer.id, '#f1c40f');
        addLog(`${currentPlayer.name} took the JACKPOT! 🎉 (+${jackpotAmount} beans)`);

        if (newPlayers[playerIndex].status === 'ghost' && newPlayers[playerIndex].beans > 0) {
          newPlayers[playerIndex].status = 'alive';
          addLog(`${currentPlayer.name} revived from Ghost! 🎉`);
        }
      }
    }

    let extraActions = 0;
    if (card.effect.extraActions) {
      extraActions = card.effect.extraActions;
      addLog(`${currentPlayer.name} gained +${extraActions} actions!`);
    }

    const alivePlayers = newPlayers.filter(p => p.status !== 'eliminated');
    let winner = null;
    if (alivePlayers.length === 1) {
      winner = alivePlayers[0];
    }

    setGameState({
      ...newState,
      players: newPlayers,
      pot: newPot,
      can: newCan,
      deck: newDeck,
      discardPile: newDiscardPile,
      actionsRemaining: gameState.actionsRemaining - card.actionCost + extraActions,
      winner,
      phase: winner ? 'gameOver' : 'action',
    });

    setTargetSelection(null);
  }, [gameState, addLog, addFloatingText, triggerConfetti]);

  const selectTarget = useCallback((targetId: string) => {
    if (!targetSelection) return;
    executeCard(targetSelection.card, targetId);
  }, [targetSelection, executeCard]);

  const cancelTargetSelection = useCallback(() => {
    setTargetSelection(null);
  }, []);

  const endTurn = useCallback(() => {
    if (!gameState || gameState.phase === 'gameOver') return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    addLog(`${currentPlayer.name} ended their turn.`);

    let nextIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
    
    while (gameState.players[nextIndex].status === 'eliminated') {
      nextIndex = (nextIndex + 1) % gameState.players.length;
      if (nextIndex === gameState.currentPlayerIndex) break;
    }

    setGameState({
      ...gameState,
      currentPlayerIndex: nextIndex,
      phase: 'draw',
      actionsRemaining: 2,
      turnNumber: gameState.turnNumber + 1,
    });
  }, [gameState, addLog]);

  const cpuTurn = useCallback(() => {
    if (!gameState) return;
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.isHuman || currentPlayer.status === 'eliminated') return;

    if (gameState.phase === 'draw') {
      setTimeout(() => drawCard(), 800);
      return;
    }

    if (gameState.phase === 'action' && gameState.actionsRemaining > 0) {
      const playableCards = currentPlayer.hand.filter(card => 
        canPlayCard(currentPlayer, card) && card.actionCost <= gameState.actionsRemaining
      );

      if (playableCards.length > 0) {
        const card = playableCards[Math.floor(Math.random() * playableCards.length)];
        const validTargets = getValidTargets(card);
        
        if (validTargets.length > 0) {
          const target = validTargets[Math.floor(Math.random() * validTargets.length)];
          setTimeout(() => executeCard(card, target.id), 1000);
        } else if (!card.effect.damage && !card.effect.steal && !card.effect.discardRandom) {
          setTimeout(() => executeCard(card), 1000);
        } else {
          setTimeout(() => endTurn(), 800);
        }
      } else {
        setTimeout(() => endTurn(), 800);
      }
      return;
    }

    if (gameState.phase === 'action' && gameState.actionsRemaining === 0) {
      setTimeout(() => endTurn(), 800);
    }
  }, [gameState, drawCard, canPlayCard, getValidTargets, executeCard, endTurn]);

  return {
    gameState,
    floatingTexts,
    gameLogs,
    showConfetti,
    targetSelection,
    initializeGame,
    drawCard,
    playCard,
    selectTarget,
    cancelTargetSelection,
    endTurn,
    cpuTurn,
    canPlayCard,
  };
};
