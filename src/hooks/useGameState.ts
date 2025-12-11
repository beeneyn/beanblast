import { useState, useCallback } from 'react';
import { GameState, Player, Card, FloatingText, GameLog, RulesConfig, DEFAULT_RULES, SuddenDeathState } from '../types/game';
import { createDeck, canGhostPlay, shuffleDeck, createSuddenDeathCards, SuddenDeathCard, CardUpgradeInfo } from '../data/cards';

const PLAYER_AVATARS = ['🧑', '🤖', '👽', '🦊', '🐼'];

const createPlayer = (id: string, name: string, isHuman: boolean, index: number, startingBeans: number): Player => ({
  id,
  name,
  beans: startingBeans,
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
  const [screenEffect, setScreenEffect] = useState<string | null>(null);
  const [targetSelection, setTargetSelection] = useState<{ card: Card; validTargets: Player[] } | null>(null);
  const [defensePrompt, setDefensePrompt] = useState<{
    attacker: Player;
    target: Player;
    attackCard: Card;
    defenseCards: Card[];
  } | null>(null);
  const [currentRules, setCurrentRules] = useState<RulesConfig>(DEFAULT_RULES);
  const [suddenDeathHands, setSuddenDeathHands] = useState<{ [playerId: string]: SuddenDeathCard[] }>({});
  const [selectedSuddenDeathCard, setSelectedSuddenDeathCard] = useState<SuddenDeathCard | null>(null);
  const [suddenDeathPlays, setSuddenDeathPlays] = useState<{ [playerId: string]: SuddenDeathCard }>({});

  const addFloatingText = useCallback((text: string, playerId: string, color: string) => {
    const id = `float-${Date.now()}-${Math.random()}`;
    setFloatingTexts(prev => [...prev, { id, text, x: 0, y: 0, color, playerId }]);
    setTimeout(() => {
      setFloatingTexts(prev => prev.filter(f => f.id !== id));
    }, 1500);
  }, []);

  const addLog = useCallback((message: string, type: 'info' | 'error' | 'warning' = 'info') => {
    setGameLogs(prev => [...prev, { id: `log-${Date.now()}-${Math.random()}`, message, timestamp: Date.now(), type }].slice(-50));
  }, []);

  const triggerConfetti = useCallback(() => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
  }, []);

  const triggerScreenEffect = useCallback((effect: string) => {
    setScreenEffect(effect);
    setTimeout(() => setScreenEffect(null), 3000);
  }, []);

  const initializeGame = useCallback(async (
    playerCount: number, 
    rules: RulesConfig = currentRules,
    deckAssets?: { upgrades: Map<string, CardUpgradeInfo>; customCards: Card[] }
  ) => {
    setCurrentRules(rules);
    
    let playerUpgrades = deckAssets?.upgrades;
    let customCards = deckAssets?.customCards;
    
    if (!deckAssets && !rules.disableUpgradedCards) {
      try {
        const res = await fetch('/api/player/deck-assets');
        if (res.ok) {
          const data = await res.json();
          if (data.upgrades && data.upgrades.length > 0) {
            playerUpgrades = new Map<string, CardUpgradeInfo>();
            for (const u of data.upgrades) {
              playerUpgrades.set(u.baseCardName, {
                upgradedName: u.upgradedName,
                description: u.description,
                effect: u.effect,
                emoji: u.emoji,
              });
            }
          }
          if (data.customCards && data.customCards.length > 0) {
            customCards = data.customCards;
          }
        }
      } catch (error) {
        console.log('Could not fetch deck assets, using base cards');
      }
    }
    
    if (rules.disableUpgradedCards) {
      playerUpgrades = undefined;
    }
    
    let deck = createDeck(rules.cardCounts, playerUpgrades, customCards);
    const players: Player[] = [];
    
    players.push(createPlayer('player-0', 'You', true, 0, rules.startingBeans));
    for (let i = 1; i < playerCount; i++) {
      players.push(createPlayer(`cpu-${i}`, `CPU ${i}`, false, i, rules.startingBeans));
    }

    for (const player of players) {
      const { drawn, remaining } = drawCards(deck, rules.startingHandSize);
      player.hand = drawn;
      deck = remaining;
    }

    setGameState({
      players,
      currentPlayerIndex: 0,
      pot: rules.potStartingBeans,
      can: rules.canStartingBeans,
      deck,
      discardPile: [],
      phase: 'draw',
      actionsRemaining: rules.actionsPerTurn,
      turnNumber: 1,
      winner: null,
      pendingAttack: null,
    });

    setGameLogs([]);
    setDefensePrompt(null);
    addLog(`Game started! Each player has ${rules.startingBeans} beans and ${rules.startingHandSize} cards.`);
  }, [addLog, currentRules]);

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
      return currentRules.enableGhostMode && canGhostPlay(card);
    }
    if (player.status === 'eliminated') return false;
    return true;
  }, [currentRules]);

  const getValidTargets = useCallback((card: Card): Player[] => {
    if (!gameState) return [];
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    
    if (card.effect.damage || card.effect.steal || card.effect.discardRandom || card.effect.instantGhost || card.effect.randomAction || card.effect.swapBeans || card.effect.jumbleLetters || card.effect.hideCards) {
      return gameState.players.filter(p => 
        p.id !== currentPlayer.id && 
        p.status !== 'eliminated' &&
        (card.effect.steal ? p.beans > 0 : true)
      );
    }
    
    return [];
  }, [gameState]);

  const resolveAttack = useCallback((
    attackCard: Card,
    attacker: Player,
    target: Player,
    blocked: boolean,
    defenseCard: Card | null
  ) => {
    if (!gameState) return;

    let newPlayers = [...gameState.players];
    let newPot = gameState.pot;
    let newDiscardPile = [...gameState.discardPile, attackCard];

    const attackerIndex = newPlayers.findIndex(p => p.id === attacker.id);
    const targetIndex = newPlayers.findIndex(p => p.id === target.id);

    newPlayers[attackerIndex] = {
      ...newPlayers[attackerIndex],
      hand: newPlayers[attackerIndex].hand.filter(c => c.id !== attackCard.id),
    };

    if (blocked && defenseCard) {
      newPlayers[targetIndex] = {
        ...newPlayers[targetIndex],
        hand: newPlayers[targetIndex].hand.filter(c => c.id !== defenseCard.id),
      };
      newDiscardPile.push(defenseCard);
      
      addFloatingText('BLOCKED!', target.id, '#3498db');
      addLog(`${target.name} blocked the attack with ${defenseCard.emoji} ${defenseCard.name}!`);
    } else {
      const damage = attackCard.effect.damage || 0;
      const newBeans = Math.max(0, target.beans - damage);
      const actualDamage = target.beans - newBeans;

      const wasGhost = target.status === 'ghost';
      let newStatus = target.status;
      
      if (newBeans === 0) {
        if (currentRules.enableGhostMode) {
          newStatus = wasGhost ? 'eliminated' : 'ghost';
        } else {
          newStatus = 'eliminated';
        }
      }
      
      newPlayers[targetIndex] = {
        ...newPlayers[targetIndex],
        beans: newBeans,
        status: newStatus,
      };
      newPot += actualDamage;

      addFloatingText(`-${actualDamage}`, target.id, '#e74c3c');
      addLog(`${target.name} took ${actualDamage} damage!`);

      if (newBeans === 0) {
        if (currentRules.enableGhostMode) {
          if (!wasGhost) {
            addLog(`${target.name} became a Ghost! 👻`);
          } else {
            addLog(`${target.name} is Double Dead! ☠️`);
          }
        } else {
          addLog(`${target.name} is eliminated! ☠️`);
        }
      }
    }

    const alivePlayers = newPlayers.filter(p => p.status !== 'eliminated');
    let winner = null;
    if (alivePlayers.length === 1) {
      winner = alivePlayers[0];
    }

    setGameState({
      ...gameState,
      players: newPlayers,
      pot: newPot,
      discardPile: newDiscardPile,
      actionsRemaining: gameState.actionsRemaining - attackCard.actionCost,
      winner,
      phase: winner ? 'gameOver' : 'action',
      pendingAttack: null,
    });

    setDefensePrompt(null);
  }, [gameState, addLog, addFloatingText, currentRules]);

  const playDefenseCard = useCallback((defenseCard: Card) => {
    if (!defensePrompt) return;
    resolveAttack(
      defensePrompt.attackCard,
      defensePrompt.attacker,
      defensePrompt.target,
      true,
      defenseCard
    );
  }, [defensePrompt, resolveAttack]);

  const skipDefense = useCallback(() => {
    if (!defensePrompt) return;
    resolveAttack(
      defensePrompt.attackCard,
      defensePrompt.attacker,
      defensePrompt.target,
      false,
      null
    );
  }, [defensePrompt, resolveAttack]);

  const initiateAttack = useCallback((card: Card, targetId: string) => {
    if (!gameState) return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    const target = gameState.players.find(p => p.id === targetId);
    if (!target) return;

    addLog(`${currentPlayer.name} played ${card.emoji} ${card.name} on ${target.name}!`);

    const defenseCards = target.hand.filter(c => c.effect.blockAttack || c.effect.deflectAttack);

    if (defenseCards.length > 0) {
      if (target.isHuman) {
        setDefensePrompt({
          attacker: currentPlayer,
          target,
          attackCard: card,
          defenseCards,
        });
      } else {
        const shouldDefend = Math.random() > 0.3;
        if (shouldDefend) {
          const defenseCard = defenseCards[0];
          setTimeout(() => {
            resolveAttack(card, currentPlayer, target, true, defenseCard);
          }, 800);
        } else {
          setTimeout(() => {
            resolveAttack(card, currentPlayer, target, false, null);
          }, 800);
        }
      }
    } else {
      resolveAttack(card, currentPlayer, target, false, null);
    }
  }, [gameState, addLog, resolveAttack]);

  const executeCard = useCallback((card: Card, targetId?: string) => {
    if (!gameState) return;

    if (card.effect.damage && targetId) {
      initiateAttack(card, targetId);
      return;
    }

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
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

    if (card.effect.steal && target) {
      const stealAmount = Math.min(card.effect.steal, target.beans);
      
      const wasTargetGhost = target.status === 'ghost';
      const targetNewBeans = target.beans - stealAmount;
      
      let targetNewStatus = target.status;
      if (targetNewBeans === 0) {
        if (currentRules.enableGhostMode) {
          targetNewStatus = wasTargetGhost ? 'eliminated' : 'ghost';
        } else {
          targetNewStatus = 'eliminated';
        }
      }
      
      newPlayers[targetIndex] = {
        ...newPlayers[targetIndex],
        beans: targetNewBeans,
        status: targetNewStatus,
      };

      const wasPlayerGhost = newPlayers[playerIndex].status === 'ghost';
      const playerNewBeans = newPlayers[playerIndex].beans + stealAmount;
      
      newPlayers[playerIndex] = {
        ...newPlayers[playerIndex],
        beans: playerNewBeans,
        status: playerNewBeans > 0 ? 'alive' : newPlayers[playerIndex].status,
      };

      addFloatingText(`-${stealAmount}`, target.id, '#f39c12');
      addFloatingText(`+${stealAmount}`, currentPlayer.id, '#27ae60');
      addLog(`${currentPlayer.name} stole ${stealAmount} bean(s) from ${target.name}!`);

      if (wasPlayerGhost && playerNewBeans > 0 && currentRules.enableGhostMode) {
        addLog(`${currentPlayer.name} revived from Ghost! 🎉`);
      }
      
      if (targetNewBeans === 0) {
        if (currentRules.enableGhostMode) {
          if (!wasTargetGhost) {
            addLog(`${target.name} became a Ghost! 👻`);
          } else {
            addLog(`${target.name} is Double Dead! ☠️`);
          }
        } else {
          addLog(`${target.name} is eliminated! ☠️`);
        }
      }
    }

    if (card.effect.heal) {
      if (newCan === 0) {
        addFloatingText('CAN EMPTY!', 'can', '#e74c3c');
        addLog(`${currentPlayer.name} tried to heal but the Can is empty!`);
      } else {
        const healAmount = Math.min(card.effect.heal, newCan);
        newPlayers[playerIndex] = {
          ...newPlayers[playerIndex],
          beans: newPlayers[playerIndex].beans + healAmount,
        };
        newCan -= healAmount;

        addFloatingText(`+${healAmount}`, currentPlayer.id, '#27ae60');
        addLog(`${currentPlayer.name} healed ${healAmount} beans!`);
      }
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
      const beanLosses: { playerId: string; loss: number }[] = [];
      const newlyEliminated: string[] = [];
      
      newPlayers = newPlayers.map(p => {
        if (p.status === 'eliminated') return p;
        const loss = Math.floor(p.beans / 2);
        totalAdded += loss;
        beanLosses.push({ playerId: p.id, loss });
        const newBeans = p.beans - loss;
        const wasGhost = p.status === 'ghost';
        
        let newStatus: 'alive' | 'ghost' | 'eliminated' = p.status;
        if (newBeans === 0) {
          if (currentRules.enableGhostMode) {
            newStatus = wasGhost ? 'eliminated' : 'ghost';
          } else {
            newStatus = 'eliminated';
          }
          if (newStatus === 'eliminated' || newStatus === 'ghost') {
            newlyEliminated.push(p.id);
          }
        }
        
        return {
          ...p,
          beans: newBeans,
          status: newStatus,
        };
      });
      newPot += totalAdded;

      beanLosses.forEach(({ playerId, loss }) => {
        if (loss > 0) {
          addFloatingText(`-${loss}`, playerId, '#8e44ad');
        }
      });
      addLog(`Market Crash! ${totalAdded} beans went to The Pot!`);
    }

    if (card.effect.takeJackpot) {
      const jackpotAmount = newPot;
      const wasGhost = newPlayers[playerIndex].status === 'ghost';
      const newBeans = newPlayers[playerIndex].beans + jackpotAmount;
      
      newPlayers[playerIndex] = {
        ...newPlayers[playerIndex],
        beans: newBeans,
        status: newBeans > 0 ? 'alive' : newPlayers[playerIndex].status,
      };
      newPot = 0;

      if (jackpotAmount > 0) {
        triggerConfetti();
        addFloatingText(`+${jackpotAmount} JACKPOT!`, currentPlayer.id, '#f1c40f');
        addLog(`${currentPlayer.name} took the JACKPOT! 🎉 (+${jackpotAmount} beans)`);

        if (wasGhost && newBeans > 0 && currentRules.enableGhostMode) {
          addLog(`${currentPlayer.name} revived from Ghost! 🎉`);
        }
      } else {
        addLog(`The Pot was empty!`);
      }
    }

    if (card.effect.instantGhost && target) {
      const wasTargetGhost = target.status === 'ghost';
      
      if (wasTargetGhost) {
        newPlayers[targetIndex] = {
          ...newPlayers[targetIndex],
          beans: 0,
          status: 'eliminated',
        };
        addFloatingText('ELIMINATED!', target.id, '#ff0000');
        addLog(`${target.name} was already a Ghost - now Double Dead! ☠️`);
      } else {
        newPlayers[targetIndex] = {
          ...newPlayers[targetIndex],
          beans: 0,
          status: currentRules.enableGhostMode ? 'ghost' : 'eliminated',
        };
        newPot += target.beans;
        addFloatingText('GHOSTED!', target.id, '#9400d3');
        addLog(`${currentPlayer.name} used Soul Reaper on ${target.name}! 💀 They became a Ghost!`);
      }
      triggerConfetti();
    }

    if (card.effect.dumpCan) {
      const canAmount = newCan;
      if (canAmount === 0) {
        addFloatingText('CAN EMPTY!', 'can', '#e74c3c');
        addLog(`${currentPlayer.name} tried to crush the Can but it was empty!`);
      } else {
        const wasGhost = newPlayers[playerIndex].status === 'ghost';
        const newBeans = newPlayers[playerIndex].beans + canAmount;
        
        newPlayers[playerIndex] = {
          ...newPlayers[playerIndex],
          beans: newBeans,
          status: newBeans > 0 ? 'alive' : newPlayers[playerIndex].status,
        };
        newCan = 0;

        triggerConfetti();
        addFloatingText(`+${canAmount} CAN CRUSHED!`, currentPlayer.id, '#27ae60');
        addLog(`${currentPlayer.name} CRUSHED THE CAN! 💪 (+${canAmount} beans)`);

        if (wasGhost && newBeans > 0 && currentRules.enableGhostMode) {
          addLog(`${currentPlayer.name} revived from Ghost! 🎉`);
        }
      }
    }

    if (card.effect.damageAll) {
      const damage = card.effect.damageAll;
      let totalDamage = 0;
      newPlayers.forEach((player, idx) => {
        if (player.id !== currentPlayer.id && player.status !== 'eliminated') {
          const wasGhost = player.status === 'ghost';
          const actualDamage = Math.min(damage, player.beans);
          const targetNewBeans = player.beans - actualDamage;
          let targetNewStatus: 'alive' | 'ghost' | 'eliminated' = player.status;
          
          if (targetNewBeans === 0 && player.status === 'alive') {
            targetNewStatus = currentRules.enableGhostMode ? 'ghost' : 'eliminated';
          } else if (wasGhost && actualDamage > 0) {
            targetNewStatus = 'eliminated';
          }
          
          newPlayers[idx] = { ...player, beans: targetNewBeans, status: targetNewStatus };
          newPot += actualDamage;
          totalDamage += actualDamage;
          addFloatingText(`-${actualDamage}`, player.id, '#e74c3c');
        }
      });
      addLog(`${currentPlayer.name} used Bean Bomb! 💣 Hit everyone for ${damage} damage!`);
      triggerConfetti();
    }

    if (card.effect.swapBeans && target) {
      const playerBeans = newPlayers[playerIndex].beans;
      const targetBeans = target.beans;
      
      newPlayers[playerIndex] = { ...newPlayers[playerIndex], beans: targetBeans };
      newPlayers[targetIndex] = { ...newPlayers[targetIndex], beans: playerBeans };
      
      addFloatingText(`🔄 ${targetBeans}`, currentPlayer.id, '#9b59b6');
      addFloatingText(`🔄 ${playerBeans}`, target.id, '#9b59b6');
      addLog(`${currentPlayer.name} swapped beans with ${target.name}! (${playerBeans} ↔ ${targetBeans})`);
      triggerConfetti();
    }

    if (card.effect.screenEffect) {
      const effects = ['invert', 'flip', 'shake', 'blur', 'hueRotate', 'grayscale'];
      const randomEffect = effects[Math.floor(Math.random() * effects.length)];
      triggerScreenEffect(randomEffect);
      addLog(`${currentPlayer.name} played Effect Card! 🎭 Screen goes wild!`);
      triggerConfetti();
    }

    if (card.effect.equallyBalanced) {
      const alivePlayers = newPlayers.filter(p => p.status !== 'eliminated');
      const totalBeans = alivePlayers.reduce((sum, p) => sum + p.beans, 0) + newPot + newCan;
      const totalRecipients = alivePlayers.length + 2;
      const beansEach = Math.floor(totalBeans / totalRecipients);
      const remainder = totalBeans % totalRecipients;
      
      alivePlayers.forEach((player, idx) => {
        const playerIdx = newPlayers.findIndex(p => p.id === player.id);
        const wasGhost = newPlayers[playerIdx].status === 'ghost';
        const newBeans = beansEach + (idx < remainder ? 1 : 0);
        newPlayers[playerIdx] = {
          ...newPlayers[playerIdx],
          beans: newBeans,
          status: newBeans > 0 ? 'alive' : newPlayers[playerIdx].status,
        };
        addFloatingText(`⚖️ ${newBeans}`, player.id, '#9b59b6');
        if (wasGhost && newBeans > 0) {
          addLog(`${player.name} revived from Ghost! 🎉`);
        }
      });
      
      newPot = beansEach;
      newCan = beansEach;
      
      addLog(`${currentPlayer.name} played Equally Balanced! ⚖️ Everyone gets ${beansEach} beans!`);
      triggerConfetti();
    }

    const effectDuration = currentRules.effectDuration ?? 3;
    const hasBothEffects = card.effect.jumbleLetters && card.effect.hideCards && target;
    
    if (card.effect.jumbleLetters && target) {
      const existingEffects = newPlayers[targetIndex].activeEffects?.filter(e => e.type !== 'jumbleLetters') || [];
      newPlayers[targetIndex] = {
        ...newPlayers[targetIndex],
        activeEffects: [
          ...existingEffects,
          { type: 'jumbleLetters', turnsRemaining: effectDuration, sourcePlayerId: currentPlayer.id }
        ],
      };
      if (!hasBothEffects) {
        addFloatingText('🌀 SCRAMBLED!', target.id, '#9b59b6');
        addLog(`${currentPlayer.name} scrambled ${target.name}'s cards for ${effectDuration} turns!`);
      }
    }

    if (card.effect.hideCards && target) {
      const existingEffects = newPlayers[targetIndex].activeEffects?.filter(e => e.type !== 'hideCards') || [];
      newPlayers[targetIndex] = {
        ...newPlayers[targetIndex],
        activeEffects: [
          ...existingEffects,
          { type: 'hideCards', turnsRemaining: effectDuration, sourcePlayerId: currentPlayer.id }
        ],
      };
      if (!hasBothEffects) {
        addFloatingText('🙈 BLINDED!', target.id, '#8e44ad');
        addLog(`${currentPlayer.name} blinded ${target.name}'s cards for ${effectDuration} turns!`);
      }
    }

    if (hasBothEffects) {
      addFloatingText('🎭 CHAOS!', target.id, 'rainbow');
      addLog(`${currentPlayer.name} unleashed CHAOS on ${target.name}! Cards scrambled AND hidden for ${effectDuration} turns!`);
      triggerConfetti();
    }

    if (card.effect.randomVisualEffect) {
      const screenEffects = ['invert', 'flip', 'shake', 'blur', 'hueRotate', 'grayscale', 'sepia', 'contrast', 'saturate', 'pixelate'];
      const allEffects = [
        { type: 'screen', name: 'invert', description: 'Inverted colors!' },
        { type: 'screen', name: 'flip', description: 'Flipped screen!' },
        { type: 'screen', name: 'shake', description: 'Earthquake!' },
        { type: 'screen', name: 'blur', description: 'Blurry vision!' },
        { type: 'screen', name: 'hueRotate', description: 'Psychedelic colors!' },
        { type: 'screen', name: 'grayscale', description: 'Black & white!' },
        { type: 'screen', name: 'sepia', description: 'Vintage vibes!' },
        { type: 'screen', name: 'contrast', description: 'High contrast!' },
        { type: 'screen', name: 'saturate', description: 'Super saturated!' },
        { type: 'targeted', name: 'jumbleLetters', description: 'Scrambled cards!' },
        { type: 'targeted', name: 'hideCards', description: 'Hidden cards!' },
        { type: 'targeted', name: 'both', description: 'TOTAL CHAOS!' },
      ];
      
      const opponents = gameState.players.filter(p => p.id !== currentPlayer.id && p.status !== 'eliminated');
      const randomEffect = allEffects[Math.floor(Math.random() * allEffects.length)];
      
      if (randomEffect.type === 'screen') {
        triggerScreenEffect(randomEffect.name);
        addLog(`${currentPlayer.name} played Effect Card! 🎭 ${randomEffect.description}`);
      } else if (opponents.length > 0) {
        const randomTarget = opponents[Math.floor(Math.random() * opponents.length)];
        const randomTargetIndex = newPlayers.findIndex(p => p.id === randomTarget.id);
        
        if (randomEffect.name === 'jumbleLetters' || randomEffect.name === 'both') {
          const existingEffects = newPlayers[randomTargetIndex].activeEffects?.filter(e => e.type !== 'jumbleLetters') || [];
          newPlayers[randomTargetIndex] = {
            ...newPlayers[randomTargetIndex],
            activeEffects: [
              ...existingEffects,
              { type: 'jumbleLetters', turnsRemaining: effectDuration, sourcePlayerId: currentPlayer.id }
            ],
          };
        }
        if (randomEffect.name === 'hideCards' || randomEffect.name === 'both') {
          const existingEffects = newPlayers[randomTargetIndex].activeEffects?.filter(e => e.type !== 'hideCards') || [];
          newPlayers[randomTargetIndex] = {
            ...newPlayers[randomTargetIndex],
            activeEffects: [
              ...existingEffects,
              { type: 'hideCards', turnsRemaining: effectDuration, sourcePlayerId: currentPlayer.id }
            ],
          };
        }
        addFloatingText('🎭 CHAOS!', randomTarget.id, 'rainbow');
        addLog(`${currentPlayer.name} played Effect Card on ${randomTarget.name}! 🎭 ${randomEffect.description}`);
      } else {
        const fallbackEffect = screenEffects[Math.floor(Math.random() * screenEffects.length)];
        triggerScreenEffect(fallbackEffect);
        addLog(`${currentPlayer.name} played Effect Card! 🎭 Screen goes wild!`);
      }
      triggerConfetti();
    }

    if (card.effect.randomAction) {
      const randomEffects = [
        { effect: 'damage', action: () => {
          if (target) {
            const damage = Math.floor(Math.random() * 3) + 1;
            const wasTargetGhost = target.status === 'ghost';
            const targetNewBeans = Math.max(0, target.beans - damage);
            let targetNewStatus = target.status;
            if (targetNewBeans === 0) {
              targetNewStatus = currentRules.enableGhostMode ? (wasTargetGhost ? 'eliminated' : 'ghost') : 'eliminated';
            }
            newPlayers[targetIndex] = { ...newPlayers[targetIndex], beans: targetNewBeans, status: targetNewStatus };
            newPot += Math.min(damage, target.beans);
            addFloatingText(`-${damage}`, target.id, '#e74c3c');
            addLog(`Wild Bean dealt ${damage} damage to ${target.name}!`);
          }
        }},
        { effect: 'heal', action: () => {
          const healAmount = Math.min(Math.floor(Math.random() * 3) + 1, newCan);
          newCan -= healAmount;
          newPlayers[playerIndex] = { ...newPlayers[playerIndex], beans: newPlayers[playerIndex].beans + healAmount };
          addFloatingText(`+${healAmount}`, currentPlayer.id, '#27ae60');
          addLog(`Wild Bean healed ${currentPlayer.name} for ${healAmount} beans!`);
        }},
        { effect: 'draw', action: () => {
          const drawCount = Math.floor(Math.random() * 3) + 1;
          const drawnCards = newDeck.slice(0, drawCount);
          newDeck = newDeck.slice(drawCount);
          newPlayers[playerIndex] = { ...newPlayers[playerIndex], hand: [...newPlayers[playerIndex].hand, ...drawnCards] };
          addLog(`Wild Bean drew ${drawCount} cards for ${currentPlayer.name}!`);
        }},
        { effect: 'steal', action: () => {
          if (target) {
            const stealAmount = Math.min(Math.floor(Math.random() * 2) + 1, target.beans);
            newPlayers[targetIndex] = { ...newPlayers[targetIndex], beans: target.beans - stealAmount };
            newPlayers[playerIndex] = { ...newPlayers[playerIndex], beans: newPlayers[playerIndex].beans + stealAmount };
            addFloatingText(`-${stealAmount}`, target.id, '#f39c12');
            addFloatingText(`+${stealAmount}`, currentPlayer.id, '#27ae60');
            addLog(`Wild Bean stole ${stealAmount} beans from ${target.name}!`);
          }
        }},
        { effect: 'potBonus', action: () => {
          const potAmount = Math.floor(Math.random() * 5) + 1;
          newCan -= Math.min(potAmount, newCan);
          newPot += potAmount;
          addLog(`Wild Bean added ${potAmount} beans to The Pot!`);
        }},
      ];
      
      const randomEffect = randomEffects[Math.floor(Math.random() * randomEffects.length)];
      addLog(`🌈 Wild Bean activates... ${randomEffect.effect}!`);
      randomEffect.action();
      triggerConfetti();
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
      ...gameState,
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
  }, [gameState, addLog, addFloatingText, triggerConfetti, initiateAttack, currentRules]);

  const playCard = useCallback((card: Card, targetId?: string) => {
    if (!gameState || gameState.phase !== 'action') return;
    if (gameState.actionsRemaining < card.actionCost) return;
    if (defensePrompt) return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!canPlayCard(currentPlayer, card)) return;

    const needsTarget = card.effect.damage || card.effect.steal || card.effect.discardRandom || card.effect.instantGhost || card.effect.randomAction || card.effect.swapBeans || card.effect.jumbleLetters || card.effect.hideCards;
    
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
  }, [gameState, canPlayCard, getValidTargets, addLog, executeCard, defensePrompt]);

  const selectTarget = useCallback((targetId: string) => {
    if (!targetSelection) return;
    const cardToExecute = targetSelection.card;
    setTargetSelection(null);
    executeCard(cardToExecute, targetId);
  }, [targetSelection, executeCard]);

  const cancelTargetSelection = useCallback(() => {
    setTargetSelection(null);
  }, []);

  const discardCard = useCallback((cardId: string) => {
    if (!gameState || gameState.phase !== 'action') return null;
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    const cardIndex = currentPlayer.hand.findIndex(c => c.id === cardId);
    if (cardIndex === -1) return null;
    
    const discardedCard = currentPlayer.hand[cardIndex];
    const newHand = currentPlayer.hand.filter(c => c.id !== cardId);
    
    const updatedPlayers = gameState.players.map(p =>
      p.id === currentPlayer.id ? { ...p, hand: newHand } : p
    );
    
    addLog(`${currentPlayer.name} discarded ${discardedCard.name}.`);
    
    setGameState({
      ...gameState,
      players: updatedPlayers,
      discardPile: [...gameState.discardPile, discardedCard],
    });
    
    return discardedCard;
  }, [gameState, addLog]);

  const triggerSuddenDeath = useCallback(() => {
    if (!gameState) return;
    
    addLog('⚠️ SUDDEN DEATH! Turn 100 reached!');
    addLog('All players reduced to 1 bean. Pot and Can emptied.');
    addLog('Everyone gets numbered cards 1-10. Highest number wins!');
    
    const alivePlayers = gameState.players.filter(p => p.status !== 'eliminated');
    
    const newHands: { [playerId: string]: SuddenDeathCard[] } = {};
    alivePlayers.forEach(player => {
      newHands[player.id] = createSuddenDeathCards(player.id);
    });
    setSuddenDeathHands(newHands);
    setSuddenDeathPlays({});
    setSelectedSuddenDeathCard(null);
    
    const updatedPlayers = gameState.players.map(p => ({
      ...p,
      beans: p.status === 'eliminated' ? 0 : 1,
      hand: [],
    }));
    
    setGameState({
      ...gameState,
      players: updatedPlayers,
      pot: 0,
      can: 0,
      phase: 'suddenDeath' as any,
      deck: [],
      discardPile: [],
      suddenDeath: {
        active: true,
        cards: {},
        revealed: false,
        winner: null,
      },
    });
  }, [gameState, addLog]);

  const endTurn = useCallback(() => {
    if (!gameState || gameState.phase === 'gameOver' || gameState.phase === 'suddenDeath') return;
    if (defensePrompt) return;

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    addLog(`${currentPlayer.name} ended their turn.`);

    const nextTurn = gameState.turnNumber + 1;
    
    if (currentRules.suddenDeathTurn > 0 && nextTurn >= currentRules.suddenDeathTurn) {
      triggerSuddenDeath();
      return;
    }

    let nextIndex = (gameState.currentPlayerIndex + 1) % gameState.players.length;
    
    while (gameState.players[nextIndex].status === 'eliminated') {
      nextIndex = (nextIndex + 1) % gameState.players.length;
      if (nextIndex === gameState.currentPlayerIndex) break;
    }

    const updatedPlayers = gameState.players.map((player, index) => {
      if (index === gameState.currentPlayerIndex && player.activeEffects && player.activeEffects.length > 0) {
        const updatedEffects = player.activeEffects
          .map(e => ({ ...e, turnsRemaining: e.turnsRemaining - 1 }))
          .filter(e => e.turnsRemaining > 0);
        return { ...player, activeEffects: updatedEffects };
      }
      return player;
    });

    setGameState({
      ...gameState,
      players: updatedPlayers,
      currentPlayerIndex: nextIndex,
      phase: 'draw',
      actionsRemaining: currentRules.actionsPerTurn,
      turnNumber: nextTurn,
    });
  }, [gameState, addLog, defensePrompt, currentRules, triggerSuddenDeath]);

  const selectSuddenDeathCard = useCallback((card: SuddenDeathCard) => {
    setSelectedSuddenDeathCard(card);
  }, []);

  const playSuddenDeathCard = useCallback(() => {
    if (!gameState || !selectedSuddenDeathCard) return;
    
    const humanPlayer = gameState.players.find(p => p.isHuman);
    if (!humanPlayer) return;
    
    setSuddenDeathPlays(prev => ({
      ...prev,
      [humanPlayer.id]: selectedSuddenDeathCard,
    }));
    
    setSuddenDeathHands(prev => ({
      ...prev,
      [humanPlayer.id]: prev[humanPlayer.id]?.filter(c => c.id !== selectedSuddenDeathCard.id) || [],
    }));
    
    setSelectedSuddenDeathCard(null);
    addLog(`You locked in your card.`);
  }, [gameState, selectedSuddenDeathCard, addLog]);

  const cpuPlaySuddenDeath = useCallback(() => {
    if (!gameState || gameState.phase !== 'suddenDeath') return;
    
    const cpuPlayers = gameState.players.filter(p => !p.isHuman && p.status !== 'eliminated');
    const newPlays: { [playerId: string]: SuddenDeathCard } = { ...suddenDeathPlays };
    const newHands: { [playerId: string]: SuddenDeathCard[] } = { ...suddenDeathHands };
    
    // Get values already used by other players
    const usedValues = new Set(Object.values(newPlays).map(card => card.value));
    
    cpuPlayers.forEach(cpu => {
      if (!newPlays[cpu.id] && newHands[cpu.id]?.length > 0) {
        // Filter out cards with values already used by others
        const availableCards = newHands[cpu.id].filter(c => !usedValues.has(c.value));
        
        if (availableCards.length > 0) {
          const randomIndex = Math.floor(Math.random() * availableCards.length);
          const chosenCard = availableCards[randomIndex];
          newPlays[cpu.id] = chosenCard;
          newHands[cpu.id] = newHands[cpu.id].filter(c => c.id !== chosenCard.id);
          usedValues.add(chosenCard.value); // Mark this value as used for next CPU
          addLog(`${cpu.name} locked in their card.`);
        }
      }
    });
    
    setSuddenDeathPlays(newPlays);
    setSuddenDeathHands(newHands);
  }, [gameState, suddenDeathPlays, suddenDeathHands, addLog]);

  const revealSuddenDeathCards = useCallback(() => {
    if (!gameState || gameState.phase !== 'suddenDeath') return;
    
    const alivePlayers = gameState.players.filter(p => p.status !== 'eliminated');
    const allPlayed = alivePlayers.every(p => suddenDeathPlays[p.id]);
    
    if (!allPlayed) {
      addLog('Waiting for all players to play their cards...');
      return;
    }
    
    addLog('🎴 Revealing all cards...');
    
    // Show all played cards
    alivePlayers.forEach(player => {
      const card = suddenDeathPlays[player.id];
      if (card) {
        addLog(`${player.name} played: ${card.value}`);
      }
    });
    
    // Pick a random winning number (1-10)
    const winningNumber = Math.floor(Math.random() * 10) + 1;
    addLog(`🎲 The winning number is: ${winningNumber}!`);
    
    // Find all players who played the winning number
    const winners = alivePlayers.filter(p => suddenDeathPlays[p.id]?.value === winningNumber);
    
    if (winners.length === 1) {
      const winner = winners[0];
      addLog(`🏆 ${winner.name} WINS SUDDEN DEATH with ${winningNumber}!`);
      triggerConfetti();
      
      setGameState(prev => prev ? {
        ...prev,
        phase: 'gameOver',
        winner: winner,
        suddenDeath: {
          ...prev.suddenDeath!,
          revealed: true,
          winner: winner,
        },
      } : null);
    } else if (winners.length > 1) {
      // Multiple players had the winning number - this shouldn't happen with unique cards
      // but handle it just in case by picking randomly
      const randomWinner = winners[Math.floor(Math.random() * winners.length)];
      addLog(`🏆 ${randomWinner.name} WINS SUDDEN DEATH with ${winningNumber}!`);
      triggerConfetti();
      
      setGameState(prev => prev ? {
        ...prev,
        phase: 'gameOver',
        winner: randomWinner,
        suddenDeath: {
          ...prev.suddenDeath!,
          revealed: true,
          winner: randomWinner,
        },
      } : null);
    } else {
      // No one had the winning number - another round!
      addLog(`❌ No one had ${winningNumber}! Another round begins...`);
      
      setSuddenDeathPlays({});
      setSelectedSuddenDeathCard(null);
      
      setGameState(prev => prev ? {
        ...prev,
        suddenDeath: {
          ...prev.suddenDeath!,
          revealed: false,
          cards: {},
        },
      } : null);
    }
  }, [gameState, suddenDeathPlays, addLog, triggerConfetti]);

  const cpuTurn = useCallback(() => {
    if (!gameState) return;
    if (defensePrompt) return;
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.isHuman || currentPlayer.status === 'eliminated') return;

    if (gameState.phase === 'draw') {
      setTimeout(() => drawCard(), 800);
      return;
    }

    if (gameState.phase === 'action' && gameState.actionsRemaining > 0) {
      const playableCards = currentPlayer.hand.filter(card => 
        canPlayCard(currentPlayer, card) && 
        card.actionCost <= gameState.actionsRemaining &&
        !card.effect.blockAttack
      );

      if (playableCards.length > 0) {
        const attackCards = playableCards.filter(c => c.effect.damage);
        const healCards = playableCards.filter(c => c.effect.heal);
        const jackpotCards = playableCards.filter(c => c.effect.takeJackpot);
        
        let cardToPlay: Card | null = null;
        
        if (currentPlayer.status === 'ghost') {
          const ghostCards = playableCards.filter(c => canGhostPlay(c));
          if (ghostCards.length > 0) {
            cardToPlay = ghostCards[0];
          }
        } else if (currentPlayer.beans < 5 && healCards.length > 0) {
          cardToPlay = healCards[0];
        } else if (gameState.pot >= 5 && jackpotCards.length > 0) {
          cardToPlay = jackpotCards[0];
        } else if (attackCards.length > 0) {
          cardToPlay = attackCards[Math.floor(Math.random() * attackCards.length)];
        } else {
          cardToPlay = playableCards[Math.floor(Math.random() * playableCards.length)];
        }

        if (cardToPlay) {
          const validTargets = getValidTargets(cardToPlay);
          
          if (validTargets.length > 0) {
            const target = validTargets[Math.floor(Math.random() * validTargets.length)];
            setTimeout(() => executeCard(cardToPlay!, target.id), 1000);
          } else if (!cardToPlay.effect.damage && !cardToPlay.effect.steal && !cardToPlay.effect.discardRandom) {
            setTimeout(() => executeCard(cardToPlay!), 1000);
          } else {
            setTimeout(() => endTurn(), 800);
          }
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
  }, [gameState, drawCard, canPlayCard, getValidTargets, executeCard, endTurn, defensePrompt]);

  const setOnlineGameState = useCallback((serverState: any) => {
    if (!serverState) return;
    
    const players: Player[] = serverState.players.map((p: any, index: number) => ({
      id: p.id,
      name: p.name,
      beans: p.beans,
      hand: p.hand || [],
      status: (p.status as 'alive' | 'ghost' | 'eliminated') || 'alive',
      isHuman: !p.isCpu,
      avatar: p.avatar || PLAYER_AVATARS[index % PLAYER_AVATARS.length],
      activeEffects: p.activeEffects || [],
    }));

    setGameState({
      players,
      currentPlayerIndex: serverState.currentPlayerIndex ?? 0,
      pot: serverState.pot ?? 0,
      can: serverState.can ?? 50,
      deck: [],
      discardPile: [],
      phase: serverState.phase || 'draw',
      actionsRemaining: serverState.actionsRemaining ?? 2,
      turnNumber: serverState.turnNumber ?? 1,
      winner: serverState.winner || null,
      pendingAttack: null,
    });

    if (serverState.pendingDefense) {
      const attacker = players.find(p => p.id === serverState.pendingDefense.attackerId);
      const target = players.find(p => p.id === serverState.pendingDefense.targetId);
      const defenseCards = target?.hand?.filter((c: Card) => c.effect?.blockAttack || c.effect?.deflectAttack) || [];
      
      if (attacker && target && defenseCards.length > 0) {
        setDefensePrompt({
          attacker,
          target,
          attackCard: serverState.pendingDefense.card,
          defenseCards,
        });
      } else if (attacker && target) {
        setDefensePrompt({
          attacker,
          target,
          attackCard: serverState.pendingDefense.card,
          defenseCards: [],
        });
      }
    } else {
      setDefensePrompt(null);
    }

    if (serverState.rules) {
      setCurrentRules(serverState.rules);
    }
  }, []);

  return {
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
  };
};
