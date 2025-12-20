import { GameState, Player, Card } from '@bean-blast/shared';
import { getCurrentPlayer, getValidTargets, canPlayCard, needsTarget, playCard, endTurn } from './gameEngine';
import type { GameEvent } from './gameEngine';

export interface CPUDecision {
  action: 'play_card' | 'end_turn';
  cardId?: string;
  targetPlayerId?: string;
}

export const makeCPUDecision = (state: GameState): CPUDecision => {
  const currentPlayer = getCurrentPlayer(state);
  
  if (currentPlayer.status !== 'alive' && currentPlayer.status !== 'ghost') {
    return { action: 'end_turn' };
  }
  
  const playableCards = currentPlayer.hand.filter((card: Card) => canPlayCard(state, card));
  
  if (playableCards.length === 0 || state.actionsRemaining === 0) {
    return { action: 'end_turn' };
  }
  
  const scoredCards = playableCards.map((card: Card) => ({
    card,
    score: scoreCard(card, state, currentPlayer)
  }));
  
  scoredCards.sort((a, b) => b.score - a.score);
  
  const bestCard = scoredCards[0];
  
  if (bestCard.score < 0 || Math.random() < 0.1) {
    return { action: 'end_turn' };
  }
  
  if (needsTarget(bestCard.card)) {
    const targets = getValidTargets(state, bestCard.card);
    if (targets.length === 0) {
      return { action: 'end_turn' };
    }
    const target = selectBestTarget(bestCard.card, targets, currentPlayer);
    return {
      action: 'play_card',
      cardId: bestCard.card.id,
      targetPlayerId: target.id
    };
  }
  
  return {
    action: 'play_card',
    cardId: bestCard.card.id
  };
};

const scoreCard = (card: Card, state: GameState, player: Player): number => {
  let score = 0;
  const targets = getValidTargets(state, card);
  
  if (card.effect.damage) {
    const weakTarget = targets.find((t: Player) => t.beans <= card.effect.damage!);
    if (weakTarget) {
      score += 50;
    } else {
      score += card.effect.damage * 5;
    }
  }
  
  if (card.effect.damageAll) {
    score += card.effect.damageAll * targets.length * 3;
  }
  
  if (card.effect.steal) {
    const richTarget = targets.find((t: Player) => t.beans >= card.effect.steal!);
    if (richTarget) {
      score += card.effect.steal * 8;
    } else {
      score += card.effect.steal * 4;
    }
  }
  
  if (card.effect.heal) {
    if (player.beans < 5) {
      score += card.effect.heal * 10;
    } else {
      score += card.effect.heal * 3;
    }
  }
  
  if (card.effect.draw) {
    if (player.hand.length < 3) {
      score += card.effect.draw * 8;
    } else {
      score += card.effect.draw * 3;
    }
  }
  
  if (card.effect.extraActions) {
    score += card.effect.extraActions * 12;
  }
  
  if (card.effect.takeJackpot && state.jackpot > 0) {
    const takeAmount = card.effect.maxTake 
      ? Math.min(card.effect.maxTake, state.jackpot)
      : state.jackpot;
    score += takeAmount * 6;
  }
  
  if (card.effect.dumpCan && state.can > 10) {
    score += state.can * 2;
  }
  
  if (card.effect.instantGhost) {
    const bestTarget = targets.reduce((best: Player | null, t: Player) => 
      !best || t.beans > best.beans ? t : best, 
      null
    );
    if (bestTarget && bestTarget.beans > 5) {
      score += 40;
    }
  }
  
  if (card.effect.swapBeans) {
    const richerTarget = targets.find((t: Player) => t.beans > player.beans);
    if (richerTarget) {
      score += (richerTarget.beans - player.beans) * 3;
    } else {
      score -= 20;
    }
  }
  
  if (card.effect.halfBeansToPot) {
    const playerBeans = player.beans;
    const othersTotalBeans = targets.reduce((sum: number, t: Player) => sum + t.beans, 0);
    if (othersTotalBeans > playerBeans * 2) {
      score += 15;
    } else {
      score -= 10;
    }
  }
  
  if (card.effect.equallyBalanced) {
    const alivePlayers = state.players.filter((p: Player) => p.status === 'alive');
    const avgBeans = alivePlayers.reduce((sum: number, p: Player) => sum + p.beans, 0) / alivePlayers.length;
    if (player.beans < avgBeans) {
      score += 20;
    } else {
      score -= 15;
    }
  }
  
  if (card.effect.blockAttack) {
    score -= 5;
  }
  
  if (card.effect.addToPot) {
    score += 5;
  }
  
  if (card.type === 'wildcard') {
    score += 10;
  }
  
  score += (Math.random() - 0.5) * 10;
  
  return score;
};

const selectBestTarget = (card: Card, targets: Player[], player: Player): Player => {
  if (card.effect.damage) {
    const killable = targets.filter((t: Player) => t.beans <= card.effect.damage!);
    if (killable.length > 0) {
      return killable.reduce((best: Player, t: Player) => t.beans > best.beans ? t : best);
    }
    return targets.reduce((best: Player, t: Player) => t.beans > best.beans ? t : best);
  }
  
  if (card.effect.steal || card.effect.instantGhost) {
    return targets.reduce((best: Player, t: Player) => t.beans > best.beans ? t : best);
  }
  
  if (card.effect.swapBeans) {
    return targets.reduce((best: Player, t: Player) => t.beans > best.beans ? t : best);
  }
  
  if (card.effect.discardRandom) {
    return targets.reduce((best: Player, t: Player) => t.hand.length > best.hand.length ? t : best);
  }
  
  return targets[Math.floor(Math.random() * targets.length)];
};

export const simulateCPUTurn = async (
  state: GameState,
  onAction: (state: GameState, events: GameEvent[]) => void,
  delay: number = 1000
): Promise<GameState> => {
  let currentState = state;
  
  while (true) {
    const decision = makeCPUDecision(currentState);
    
    await new Promise(resolve => setTimeout(resolve, delay));
    
    if (decision.action === 'end_turn') {
      const { newState, events } = endTurn(currentState);
      onAction(newState, events);
      return newState;
    }
    
    if (decision.action === 'play_card' && decision.cardId) {
      const { newState, events } = playCard(
        currentState, 
        decision.cardId, 
        decision.targetPlayerId
      );
      onAction(newState, events);
      currentState = newState;
      
      if (currentState.phase === 'gameOver') {
        return currentState;
      }
      
      if (currentState.actionsRemaining === 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
        const { newState: endState, events: endEvents } = endTurn(currentState);
        onAction(endState, endEvents);
        return endState;
      }
    }
  }
};
