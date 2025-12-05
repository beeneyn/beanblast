import { GoogleGenAI } from "@google/genai";
import { ServerGameState, Player, Card, canGhostPlay } from "./gameEngine";

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

interface GameContext {
  cpuName: string;
  cpuBeans: number;
  cpuStatus: string;
  cpuHand: string[];
  opponents: Array<{ name: string; beans: number; status: string }>;
  pot: number;
  can: number;
  isMyTurn: boolean;
  phase: string;
  lastAction?: string;
  actionType: 'turn_start' | 'played_card' | 'got_attacked' | 'defended' | 'took_damage' | 'won' | 'lost' | 'chat';
}

function buildGameContext(state: ServerGameState, cpuPlayer: Player, actionType: GameContext['actionType'], lastAction?: string): GameContext {
  const opponents = state.players
    .filter(p => p.id !== cpuPlayer.id && p.status !== 'eliminated')
    .map(p => ({ name: p.name, beans: p.beans, status: p.status }));

  return {
    cpuName: cpuPlayer.name,
    cpuBeans: cpuPlayer.beans,
    cpuStatus: cpuPlayer.status,
    cpuHand: cpuPlayer.hand.map(c => c.name),
    opponents,
    pot: state.pot,
    can: state.can,
    isMyTurn: state.players[state.currentPlayerIndex].id === cpuPlayer.id,
    phase: state.phase,
    lastAction,
    actionType,
  };
}

function buildPrompt(context: GameContext): string {
  const basePersonality = `You are ${context.cpuName}, a competitive and witty CPU player in Bean Blast, a battle royale card game. 
You're playing against real human players and want to be entertaining while also being a worthy opponent.
Your personality traits: competitive, playful trash-talk, celebrates victories, groans at bad luck, taunts opponents when ahead.
Keep responses SHORT (1-2 sentences max), casual, and fun. Use emojis occasionally. Never break character.`;

  const gameState = `
Current situation:
- Your beans: ${context.cpuBeans} ${context.cpuStatus === 'ghost' ? '(GHOST MODE - one hit from elimination!)' : ''}
- Your hand: ${context.cpuHand.join(', ') || 'empty'}
- Opponents: ${context.opponents.map(o => `${o.name} (${o.beans} beans${o.status === 'ghost' ? ', GHOST' : ''})`).join(', ')}
- The Pot (jackpot): ${context.pot} beans
- The Can (healing pool): ${context.can} beans
- It's ${context.isMyTurn ? 'YOUR turn' : "someone else's turn"}`;

  let situationPrompt = '';
  
  switch (context.actionType) {
    case 'turn_start':
      situationPrompt = `It's your turn! You're about to make a move. Say something to psych out your opponents or hype yourself up.`;
      break;
    case 'played_card':
      situationPrompt = `You just played: ${context.lastAction}. React to your own play - be smug if it's a good move, or explain your strategy.`;
      break;
    case 'got_attacked':
      situationPrompt = `You just got attacked! ${context.lastAction}. React - are you worried? Angry? Going to get revenge?`;
      break;
    case 'defended':
      situationPrompt = `You successfully blocked an attack with your Tin Can! Taunt the attacker.`;
      break;
    case 'took_damage':
      situationPrompt = `You took damage and couldn't block it. ${context.lastAction}. Express your frustration or promise revenge.`;
      break;
    case 'won':
      situationPrompt = `YOU WON THE GAME! Celebrate your victory and gloat a little!`;
      break;
    case 'lost':
      situationPrompt = `You've been eliminated from the game. React - good game, or vow revenge next time?`;
      break;
    case 'chat':
      situationPrompt = `Someone said something in chat or it's been quiet. Make casual game table talk, comment on the game state, or trash talk an opponent.`;
      break;
  }

  return `${basePersonality}

${gameState}

${situationPrompt}

Respond with a single short chat message (1-2 sentences). Be entertaining and in-character. Do not use quotation marks around your response.`;
}

export async function generateCpuChatMessage(
  state: ServerGameState,
  cpuPlayer: Player,
  actionType: GameContext['actionType'],
  lastAction?: string
): Promise<string> {
  try {
    const context = buildGameContext(state, cpuPlayer, actionType, lastAction);
    const prompt = buildPrompt(context);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const text = response.text?.trim() || getFallbackMessage(actionType, cpuPlayer.name);
    return text.replace(/^["']|["']$/g, '');
  } catch (error) {
    console.error('CPU AI chat error:', error);
    return getFallbackMessage(actionType, cpuPlayer.name);
  }
}

function getFallbackMessage(actionType: GameContext['actionType'], cpuName: string): string {
  const fallbacks: Record<GameContext['actionType'], string[]> = {
    turn_start: [
      "My turn! Let's see what I can do... 🎯",
      "Alright, time to make some moves!",
      "Watch and learn, humans! 🤖",
    ],
    played_card: [
      "How do you like that?",
      "Strategic genius right here!",
      "Calculated! 🧮",
    ],
    got_attacked: [
      "Hey! That wasn't nice! 😤",
      "Oh it's ON now!",
      "You'll regret that...",
    ],
    defended: [
      "Nice try! 🛡️",
      "Blocked! Better luck next time!",
      "Can't touch this!",
    ],
    took_damage: [
      "Ouch! That hurt... 😵",
      "I'll get you back for that!",
      "Lucky shot...",
    ],
    won: [
      "GG! Better luck next time, humans! 🏆",
      "Victory is mine! 🎉",
      "And THAT'S how it's done!",
    ],
    lost: [
      "Good game everyone! 👏",
      "I'll be back stronger next time!",
      "Well played... for now. 😤",
    ],
    chat: [
      "This game is getting intense!",
      "Who's feeling lucky? 🍀",
      "The beans must flow...",
    ],
  };

  const messages = fallbacks[actionType];
  return messages[Math.floor(Math.random() * messages.length)];
}

export async function decideCpuAction(
  state: ServerGameState,
  cpuPlayer: Player
): Promise<{ action: 'draw' | 'play' | 'end_turn'; cardId?: string; targetId?: string } | null> {
  if (state.players[state.currentPlayerIndex].id !== cpuPlayer.id) {
    return null;
  }

  if (state.phase === 'draw') {
    return { action: 'draw' };
  }

  if (state.phase === 'action' && state.actionsRemaining > 0) {
    const playableCards = cpuPlayer.hand.filter(card => {
      if (cpuPlayer.status === 'ghost') {
        return canGhostPlay(card);
      }
      return card.actionCost <= state.actionsRemaining;
    });

    if (playableCards.length === 0) {
      return { action: 'end_turn' };
    }

    const cardToPlay = playableCards[Math.floor(Math.random() * playableCards.length)];
    
    const aliveOpponents = state.players.filter(
      p => p.id !== cpuPlayer.id && p.status !== 'eliminated'
    );
    const targetId = aliveOpponents.length > 0 
      ? aliveOpponents[Math.floor(Math.random() * aliveOpponents.length)].id 
      : undefined;

    return { action: 'play', cardId: cardToPlay.id, targetId };
  }

  return { action: 'end_turn' };
}
