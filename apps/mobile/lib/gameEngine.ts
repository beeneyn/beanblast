import { 
  GameState, 
  Player, 
  Card, 
  RulesConfig, 
  DEFAULT_RULES,
  GamePhase
} from '@bean-blast/shared';
import { createDeck, shuffleDeck, canGhostPlay } from '@bean-blast/shared';

export interface GameAction {
  type: 'play_card' | 'end_turn' | 'draw_card' | 'select_target';
  cardId?: string;
  targetPlayerId?: string;
}

export interface GameEvent {
  type: 'card_played' | 'damage_dealt' | 'beans_stolen' | 'beans_healed' | 
        'card_drawn' | 'turn_started' | 'turn_ended' | 'player_eliminated' | 
        'game_over' | 'attack_blocked' | 'beans_to_pot';
  playerId?: string;
  targetId?: string;
  cardName?: string;
  amount?: number;
  message: string;
}

export const createInitialGameState = (
  playerCount: number = 4,
  rules: RulesConfig = DEFAULT_RULES
): GameState => {
  const deck = createDeck(rules.cardCounts);
  const players: Player[] = [];
  
  players.push({
    id: 'player-0',
    name: 'You',
    beans: rules.startingBeans,
    hand: [],
    status: 'alive',
    isHuman: true,
    avatar: '😊',
  });
  
  for (let i = 1; i < playerCount; i++) {
    players.push({
      id: `player-${i}`,
      name: `CPU ${i}`,
      beans: rules.startingBeans,
      hand: [],
      status: 'alive',
      isHuman: false,
      avatar: '🤖',
    });
  }
  
  let currentDeck = [...deck];
  for (const player of players) {
    for (let i = 0; i < rules.startingHandSize; i++) {
      if (currentDeck.length > 0) {
        player.hand.push(currentDeck.pop()!);
      }
    }
  }
  
  return {
    players,
    currentPlayerIndex: 0,
    deck: currentDeck,
    discardPile: [],
    jackpot: rules.potStartingBeans,
    can: rules.canStartingBeans,
    phase: 'action',
    actionsRemaining: rules.actionsPerTurn,
    turn: 1,
    winner: null,
    rules,
  };
};

export const getCurrentPlayer = (state: GameState): Player => {
  return state.players[state.currentPlayerIndex];
};

export const getAlivePlayers = (state: GameState): Player[] => {
  return state.players.filter((p: Player) => p.status === 'alive');
};

export const getValidTargets = (state: GameState, card: Card): Player[] => {
  const currentPlayer = getCurrentPlayer(state);
  return state.players.filter((p: Player) => 
    p.id !== currentPlayer.id && 
    (p.status === 'alive' || (p.status === 'ghost' && card.effect.steal))
  );
};

export const canPlayCard = (state: GameState, card: Card): boolean => {
  const currentPlayer = getCurrentPlayer(state);
  
  if (currentPlayer.status === 'ghost') {
    return canGhostPlay(card) && state.actionsRemaining >= card.actionCost;
  }
  
  return state.actionsRemaining >= card.actionCost;
};

export const needsTarget = (card: Card): boolean => {
  return !!(
    card.effect.damage || 
    card.effect.steal || 
    card.effect.skipOpponentTurn ||
    card.effect.instantGhost ||
    card.effect.swapBeans ||
    card.effect.discardRandom
  );
};

export const playCard = (
  state: GameState, 
  cardId: string, 
  targetPlayerId?: string
): { newState: GameState; events: GameEvent[] } => {
  const events: GameEvent[] = [];
  let newState = { 
    ...state,
    players: state.players.map(p => ({ ...p, hand: [...p.hand] })),
    deck: [...state.deck],
    discardPile: [...state.discardPile]
  };
  const playerIndex = newState.currentPlayerIndex;
  let currentPlayer = newState.players[playerIndex];
  const cardIndex = currentPlayer.hand.findIndex((c: Card) => c.id === cardId);
  
  if (cardIndex === -1) {
    return { newState: state, events: [{ type: 'card_played', message: 'Card not found' }] };
  }
  
  const card = currentPlayer.hand[cardIndex];
  
  if (!canPlayCard(state, card)) {
    return { newState: state, events: [{ type: 'card_played', message: 'Not enough actions' }] };
  }
  
  currentPlayer.hand = currentPlayer.hand.filter((c: Card) => c.id !== cardId);
  newState.discardPile = [...newState.discardPile, card];
  newState.actionsRemaining -= card.actionCost;
  
  const target = targetPlayerId 
    ? newState.players.find((p: Player) => p.id === targetPlayerId) 
    : undefined;

  if (card.effect.damage && target) {
    const hasShield = target.hand.some((c: Card) => c.effect.blockAttack);
    
    if (hasShield) {
      const shieldCard = target.hand.find((c: Card) => c.effect.blockAttack)!;
      const targetIndex = newState.players.findIndex((p: Player) => p.id === target.id);
      newState.players[targetIndex] = {
        ...target,
        hand: target.hand.filter((c: Card) => c.id !== shieldCard.id)
      };
      newState.discardPile = [...newState.discardPile, shieldCard];
      events.push({
        type: 'attack_blocked',
        playerId: target.id,
        cardName: shieldCard.name,
        message: `${target.name} blocked with ${shieldCard.name}!`
      });
    } else {
      const damage = card.effect.damage;
      const targetIndex = newState.players.findIndex((p: Player) => p.id === target.id);
      const newBeans = Math.max(0, target.beans - damage);
      newState.players[targetIndex] = { ...target, beans: newBeans };
      
      events.push({
        type: 'damage_dealt',
        playerId: currentPlayer.id,
        targetId: target.id,
        amount: damage,
        cardName: card.name,
        message: `${currentPlayer.name} dealt ${damage} damage to ${target.name}!`
      });
      
      if (newBeans === 0) {
        newState.players[targetIndex].status = newState.rules.enableGhostMode ? 'ghost' : 'eliminated';
        events.push({
          type: 'player_eliminated',
          playerId: target.id,
          message: `${target.name} has been ${newState.rules.enableGhostMode ? 'turned into a ghost' : 'eliminated'}!`
        });
      }
    }
  }

  if (card.effect.damageAll) {
    const damage = card.effect.damageAll;
    newState.players = newState.players.map((p: Player) => {
      if (p.id === currentPlayer.id || p.status !== 'alive') return p;
      const newBeans = Math.max(0, p.beans - damage);
      if (newBeans === 0) {
        events.push({
          type: 'player_eliminated',
          playerId: p.id,
          message: `${p.name} has been eliminated!`
        });
        return { ...p, beans: 0, status: newState.rules.enableGhostMode ? 'ghost' : 'eliminated' as const };
      }
      return { ...p, beans: newBeans };
    });
    events.push({
      type: 'damage_dealt',
      playerId: currentPlayer.id,
      amount: damage,
      cardName: card.name,
      message: `${currentPlayer.name} dealt ${damage} damage to all players!`
    });
  }

  if (card.effect.steal && target) {
    const stealAmount = Math.min(card.effect.steal, target.beans);
    const targetIndex = newState.players.findIndex((p: Player) => p.id === target.id);
    newState.players[targetIndex] = { ...target, beans: target.beans - stealAmount };
    currentPlayer.beans += stealAmount;
    events.push({
      type: 'beans_stolen',
      playerId: currentPlayer.id,
      targetId: target.id,
      amount: stealAmount,
      message: `${currentPlayer.name} stole ${stealAmount} beans from ${target.name}!`
    });
  }

  if (card.effect.heal) {
    const healAmount = Math.min(card.effect.heal, newState.can);
    currentPlayer.beans += healAmount;
    newState.can -= healAmount;
    events.push({
      type: 'beans_healed',
      playerId: currentPlayer.id,
      amount: healAmount,
      message: `${currentPlayer.name} took ${healAmount} beans from The Can!`
    });
  }

  if (card.effect.draw) {
    for (let i = 0; i < card.effect.draw && newState.deck.length > 0; i++) {
      const drawnCard = newState.deck.pop()!;
      currentPlayer.hand.push(drawnCard);
    }
    events.push({
      type: 'card_drawn',
      playerId: currentPlayer.id,
      amount: card.effect.draw,
      message: `${currentPlayer.name} drew ${card.effect.draw} cards!`
    });
  }

  if (card.effect.extraActions) {
    newState.actionsRemaining += card.effect.extraActions;
    events.push({
      type: 'card_played',
      playerId: currentPlayer.id,
      message: `${currentPlayer.name} gained ${card.effect.extraActions} extra actions!`
    });
  }

  if (card.effect.takeJackpot) {
    const takeAmount = card.effect.maxTake 
      ? Math.min(card.effect.maxTake, newState.jackpot)
      : newState.jackpot;
    currentPlayer.beans += takeAmount;
    newState.jackpot -= takeAmount;
    events.push({
      type: 'beans_healed',
      playerId: currentPlayer.id,
      amount: takeAmount,
      message: `${currentPlayer.name} took ${takeAmount} beans from The Pot!`
    });
  }

  if (card.effect.addToPot) {
    const addAmount = Math.min(card.effect.addToPot, newState.can);
    newState.jackpot += addAmount;
    newState.can -= addAmount;
    events.push({
      type: 'beans_to_pot',
      amount: addAmount,
      message: `${addAmount} beans moved from The Can to The Pot!`
    });
  }

  if (card.effect.halfBeansToPot) {
    let totalAdded = 0;
    newState.players = newState.players.map((p: Player) => {
      if (p.status !== 'alive') return p;
      const half = Math.floor(p.beans / 2);
      totalAdded += half;
      return { ...p, beans: p.beans - half };
    });
    newState.jackpot += totalAdded;
    currentPlayer.beans = newState.players.find((p: Player) => p.id === currentPlayer.id)!.beans;
    events.push({
      type: 'beans_to_pot',
      amount: totalAdded,
      message: `Market Crash! ${totalAdded} beans added to The Pot!`
    });
  }

  if (card.effect.dumpCan) {
    const canBeans = newState.can;
    currentPlayer.beans += canBeans;
    newState.can = 0;
    events.push({
      type: 'beans_healed',
      playerId: currentPlayer.id,
      amount: canBeans,
      message: `${currentPlayer.name} crushed The Can and took ${canBeans} beans!`
    });
  }

  if (card.effect.swapBeans && target) {
    const targetIndex = newState.players.findIndex((p: Player) => p.id === target.id);
    const tempBeans = currentPlayer.beans;
    currentPlayer.beans = target.beans;
    newState.players[targetIndex] = { ...target, beans: tempBeans };
    events.push({
      type: 'beans_stolen',
      playerId: currentPlayer.id,
      targetId: target.id,
      message: `${currentPlayer.name} swapped beans with ${target.name}!`
    });
  }

  if (card.effect.instantGhost && target) {
    const targetIndex = newState.players.findIndex((p: Player) => p.id === target.id);
    newState.jackpot += target.beans;
    newState.players[targetIndex] = { 
      ...target, 
      beans: 0, 
      status: newState.rules.enableGhostMode ? 'ghost' : 'eliminated' 
    };
    events.push({
      type: 'player_eliminated',
      playerId: target.id,
      message: `${currentPlayer.name} used Soul Reaper! ${target.name} is now a ghost!`
    });
  }

  if (card.effect.equallyBalanced) {
    const alivePlayers = newState.players.filter((p: Player) => p.status === 'alive');
    const totalBeans = alivePlayers.reduce((sum: number, p: Player) => sum + p.beans, 0);
    const beansEach = Math.floor(totalBeans / alivePlayers.length);
    const remainder = totalBeans % alivePlayers.length;
    
    newState.players = newState.players.map((p: Player, i: number) => {
      if (p.status !== 'alive') return p;
      return { ...p, beans: beansEach + (i === 0 ? remainder : 0) };
    });
    currentPlayer.beans = newState.players.find((p: Player) => p.id === currentPlayer.id)!.beans;
    events.push({
      type: 'card_played',
      message: `Equally Balanced! All players now have ${beansEach} beans!`
    });
  }

  if (card.effect.discardRandom && target) {
    const targetIndex = newState.players.findIndex((p: Player) => p.id === target.id);
    const targetPlayer = newState.players[targetIndex];
    if (targetPlayer.hand.length > 0) {
      const randomIndex = Math.floor(Math.random() * targetPlayer.hand.length);
      const discardedCard = targetPlayer.hand[randomIndex];
      newState.players[targetIndex] = {
        ...targetPlayer,
        hand: targetPlayer.hand.filter((_: Card, i: number) => i !== randomIndex)
      };
      newState.discardPile = [...newState.discardPile, discardedCard];
      events.push({
        type: 'card_played',
        targetId: target.id,
        message: `${target.name} discarded ${discardedCard.name}!`
      });
    }
  }

  if (card.effect.randomAction) {
    events.push({
      type: 'card_played',
      cardName: card.name,
      message: `Wild Bean! A random effect occurred!`
    });
  }

  events.unshift({
    type: 'card_played',
    playerId: currentPlayer.id,
    cardName: card.name,
    message: `${currentPlayer.name} played ${card.name}!`
  });

  newState = checkWinCondition(newState, events);
  
  return { newState, events };
};

export const endTurn = (state: GameState): { newState: GameState; events: GameEvent[] } => {
  const events: GameEvent[] = [];
  let newState = { 
    ...state,
    players: state.players.map(p => ({ ...p, hand: [...p.hand] })),
    deck: [...state.deck],
    discardPile: [...state.discardPile]
  };
  
  const currentPlayer = newState.players[newState.currentPlayerIndex];
  events.push({
    type: 'turn_ended',
    playerId: currentPlayer.id,
    message: `${currentPlayer.name}'s turn ended.`
  });
  
  if (newState.deck.length > 0) {
    const drawnCard = newState.deck.pop()!;
    const player = newState.players[newState.currentPlayerIndex];
    player.hand.push(drawnCard);
  }
  
  let nextIndex = (newState.currentPlayerIndex + 1) % newState.players.length;
  let attempts = 0;
  while (
    newState.players[nextIndex].status === 'eliminated' && 
    attempts < newState.players.length
  ) {
    nextIndex = (nextIndex + 1) % newState.players.length;
    attempts++;
  }
  
  newState.currentPlayerIndex = nextIndex;
  newState.actionsRemaining = newState.rules.actionsPerTurn;
  
  if (nextIndex === 0) {
    newState.turn += 1;
  }
  
  const nextPlayer = getCurrentPlayer(newState);
  events.push({
    type: 'turn_started',
    playerId: nextPlayer.id,
    message: `${nextPlayer.name}'s turn!`
  });
  
  newState = checkWinCondition(newState, events);
  
  return { newState, events };
};

const checkWinCondition = (state: GameState, events: GameEvent[]): GameState => {
  const alivePlayers = state.players.filter((p: Player) => p.status === 'alive');
  
  if (alivePlayers.length === 1) {
    const winner = alivePlayers[0];
    events.push({
      type: 'game_over',
      playerId: winner.id,
      message: `${winner.name} wins the game!`
    });
    return { ...state, phase: 'gameOver', winner };
  }
  
  if (alivePlayers.length === 0) {
    return { ...state, phase: 'gameOver', winner: null };
  }
  
  return state;
};

export const drawCard = (state: GameState): GameState => {
  if (state.deck.length === 0) return state;
  
  const newState = { ...state };
  const card = newState.deck.pop()!;
  const playerIndex = newState.currentPlayerIndex;
  newState.players[playerIndex] = {
    ...newState.players[playerIndex],
    hand: [...newState.players[playerIndex].hand, card]
  };
  
  return newState;
};
