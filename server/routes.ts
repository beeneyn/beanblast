import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { v4 as uuidv4 } from "uuid";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, hashPassword, verifyPassword } from "./auth";
import { 
  initializeServerGame, 
  addCpuPlayer, 
  getPublicGameState,
  executeDrawCard,
  executePlayCard,
  executeDefense,
  executeEndTurn,
  executeCpuTurn,
  type ServerGameState,
  type RulesConfig,
  DEFAULT_RULES
} from "./gameEngine";
import { generateCpuChatMessage } from "./cpuAI";
import { seedSkins } from "./seedSkins";
import { seedUpgrades } from "./seedUpgrades";
import { validateEffectDslServer } from "./effectValidation";

const activeGames = new Map<string, ServerGameState>();
const playerConnections = new Map<string, { ws: WebSocket; gameId: string; userId: string }>();

interface MatchmakingEntry {
  odId: string;
  displayName: string;
  avatar?: string;
  elo: number;
  joinedAt: number;
  ws?: WebSocket;
}

interface MatchmakingLobby {
  id: string;
  players: MatchmakingEntry[];
  maxPlayers: number;
  createdAt: number;
  timeoutId?: NodeJS.Timeout;
  gameId?: string;
}

const matchmakingLobbies = new Map<string, MatchmakingLobby>();
const playerToLobby = new Map<string, string>();
const playerToGameReady = new Map<string, string>();
const MATCHMAKING_TIMEOUT_MS = 5 * 60 * 1000;
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 4;

function broadcastToMatchmakingLobby(lobbyId: string, message: any) {
  const lobby = matchmakingLobbies.get(lobbyId);
  if (!lobby) return;
  
  lobby.players.forEach(player => {
    if (player.ws && (player.ws as any).readyState === WebSocket.OPEN) {
      player.ws.send(JSON.stringify(message));
    }
  });
}

async function startMatchmakingGame(lobbyId: string) {
  const lobby = matchmakingLobbies.get(lobbyId);
  if (!lobby || lobby.players.length < 1) return;

  if (lobby.timeoutId) {
    clearTimeout(lobby.timeoutId);
  }

  const joinCode = generateJoinCode();
  const gameRules: RulesConfig = DEFAULT_RULES;

  const hostPlayer = lobby.players[0];
  const game = await storage.createGame({
    hostUserId: hostPlayer.odId,
    maxPlayers: MAX_PLAYERS,
    joinCode,
    rulesJson: gameRules,
    status: "waiting",
    mode: "matchmaking",
  });

  for (let i = 0; i < lobby.players.length; i++) {
    const player = lobby.players[i];
    await storage.addGamePlayer({
      gameId: game.id,
      userId: player.odId,
      seatIndex: i,
      isCpu: false,
      isHost: i === 0,
      playerName: player.displayName,
      avatar: player.avatar,
    });
  }

  const cpuNeeded = Math.max(0, MIN_PLAYERS - lobby.players.length);
  const cpuToFill = lobby.players.length >= MAX_PLAYERS ? 0 : MAX_PLAYERS - lobby.players.length;
  const cpuCount = Math.max(cpuNeeded, cpuToFill);
  const cpuNames = ['Bean Bot', 'Roast Master', 'Can Crusher', 'Spoon Slinger'];
  const cpuAvatars = ['🤖', '🔥', '🥫', '🥄'];
  for (let i = 0; i < cpuCount; i++) {
    await storage.addGamePlayer({
      gameId: game.id,
      seatIndex: lobby.players.length + i,
      isCpu: true,
      isHost: false,
      playerName: cpuNames[i % cpuNames.length],
      avatar: cpuAvatars[i % cpuAvatars.length],
    });
  }

  const players = await storage.getGamePlayers(game.id);
  await storage.updateGame(game.id, { 
    currentPlayers: players.length,
    status: "active" 
  });

  const playerData = players.map((p, index) => ({
    userId: p.userId || `cpu-${index}`,
    name: p.playerName,
    isCpu: p.isCpu,
    avatar: p.avatar ?? undefined,
  }));

  const serverState = initializeServerGame(game.id, playerData, gameRules);
  activeGames.set(game.id, serverState);

  lobby.gameId = game.id;

  broadcastToMatchmakingLobby(lobbyId, {
    type: 'matchmaking_game_starting',
    gameId: game.id,
  });

  lobby.players.forEach(player => {
    playerToLobby.delete(player.odId);
    playerToGameReady.set(player.odId, game.id);
    setTimeout(() => {
      playerToGameReady.delete(player.odId);
    }, 60000);
  });
  matchmakingLobbies.delete(lobbyId);
}

function calculateEloChange(
  playerElo: number,
  opponentElos: number[],
  won: boolean,
  placement: number,
  totalPlayers: number
): number {
  if (opponentElos.length === 0) return 0;
  
  const K = 32;
  
  const avgOpponentElo = opponentElos.reduce((a, b) => a + b, 0) / opponentElos.length;
  
  const expectedScore = 1 / (1 + Math.pow(10, (avgOpponentElo - playerElo) / 400));
  
  let actualScore: number;
  if (won) {
    actualScore = 1;
  } else {
    actualScore = Math.max(0, (totalPlayers - placement) / (totalPlayers - 1)) * 0.5;
  }
  
  const placementMultiplier = won ? 1.5 : (placement <= 2 ? 0.8 : 1);
  
  let eloChange = Math.round(K * (actualScore - expectedScore) * placementMultiplier);
  
  if (won) {
    eloChange = Math.max(5, eloChange);
  } else if (placement === totalPlayers) {
    eloChange = Math.min(-5, eloChange);
  }
  
  return eloChange;
}

function getEloRank(elo: number): { name: string; color: string } {
  if (elo >= 2000) return { name: 'Grandmaster', color: '#ff4500' };
  if (elo >= 1800) return { name: 'Master', color: '#9932cc' };
  if (elo >= 1600) return { name: 'Diamond', color: '#00bfff' };
  if (elo >= 1400) return { name: 'Platinum', color: '#00ced1' };
  if (elo >= 1200) return { name: 'Gold', color: '#ffd700' };
  if (elo >= 1000) return { name: 'Silver', color: '#c0c0c0' };
  if (elo >= 800) return { name: 'Bronze', color: '#cd7f32' };
  return { name: 'Iron', color: '#71797e' };
}

function generateJoinCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function broadcastToGame(gameId: string, message: any, excludeUserId?: string) {
  playerConnections.forEach((conn) => {
    if (conn.gameId === gameId && conn.ws.readyState === WebSocket.OPEN) {
      if (!excludeUserId || conn.userId !== excludeUserId) {
        conn.ws.send(JSON.stringify(message));
      }
    }
  });
}

async function sendCpuChatMessage(
  gameId: string, 
  state: ServerGameState, 
  cpuPlayer: any, 
  actionType: 'turn_start' | 'played_card' | 'got_attacked' | 'defended' | 'took_damage' | 'won' | 'lost' | 'chat',
  lastAction?: string
) {
  try {
    const message = await generateCpuChatMessage(state, cpuPlayer, actionType, lastAction);
    const chatMsg = {
      id: uuidv4(),
      playerId: cpuPlayer.id,
      playerName: cpuPlayer.name,
      message,
      timestamp: Date.now(),
    };
    
    broadcastToGame(gameId, { type: 'chat_message', message: chatMsg });
  } catch (error) {
    console.error('Failed to send CPU chat message:', error);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);
  
  seedSkins().catch(err => console.error('Failed to seed skins:', err));
  seedUpgrades().catch(err => console.error('Failed to seed upgrades:', err));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'OK' });
  });

  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { email, username, password, displayName } = req.body;

      if (!email || !username || !password) {
        return res.status(400).json({ message: "Email, username, and password are required" });
      }

      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const passwordHash = await hashPassword(password);
      const user = await storage.createUser({
        email,
        username,
        passwordHash,
        displayName: displayName || username,
      });

      req.session.userId = user.id;
      
      const rank = getEloRank(user.elo ?? 1000);
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username, 
          displayName: user.displayName,
          avatar: user.avatar,
          gamesPlayed: user.gamesPlayed,
          gamesWon: user.gamesWon,
          coins: user.coins,
          elo: user.elo ?? 1000,
          peakElo: user.peakElo ?? 1000,
          rank: rank.name,
          rankColor: rank.color,
        } 
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const validPassword = await verifyPassword(password, user.passwordHash);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      req.session.userId = user.id;
      
      const rank = getEloRank(user.elo ?? 1000);
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username, 
          displayName: user.displayName,
          avatar: user.avatar,
          gamesPlayed: user.gamesPlayed,
          gamesWon: user.gamesWon,
          coins: user.coins,
          elo: user.elo ?? 1000,
          peakElo: user.peakElo ?? 1000,
          rank: rank.name,
          rankColor: rank.color,
        } 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out" });
    });
  });

  app.get('/api/auth/user', isAuthenticated, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const rank = getEloRank(user.elo ?? 1000);
      res.json({ 
        id: user.id, 
        email: user.email, 
        username: user.username, 
        displayName: user.displayName,
        avatar: user.avatar,
        gamesPlayed: user.gamesPlayed,
        gamesWon: user.gamesWon,
        coins: user.coins,
        elo: user.elo ?? 1000,
        peakElo: user.peakElo ?? 1000,
        rank: rank.name,
        rankColor: rank.color,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post('/api/user/record-win', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { playerCount = 2, opponentElos = [] } = req.body;
      
      const validPlayerCount = Math.max(2, Math.min(5, Number(playerCount) || 2));
      const baseCoins = 50;
      const bonusCoins = (validPlayerCount - 2) * 25;
      const coinsEarned = baseCoins + bonusCoins;
      
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const playerElo = currentUser.elo ?? 1000;
      const validOpponentElos = Array.isArray(opponentElos) && opponentElos.length > 0
        ? opponentElos.map((e: any) => Number(e) || 1000)
        : Array(validPlayerCount - 1).fill(1000);
      
      const eloChange = calculateEloChange(playerElo, validOpponentElos, true, 1, validPlayerCount);
      
      const user = await storage.recordWin(userId, coinsEarned, eloChange);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const rank = getEloRank(user.elo ?? 1000);
      res.json({ 
        gamesWon: user.gamesWon,
        gamesPlayed: user.gamesPlayed,
        coins: user.coins,
        coinsEarned,
        elo: user.elo ?? 1000,
        peakElo: user.peakElo ?? 1000,
        eloChange,
        rank: rank.name,
        rankColor: rank.color,
      });
    } catch (error) {
      console.error("Record win error:", error);
      res.status(500).json({ message: "Failed to record win" });
    }
  });

  app.post('/api/user/record-game', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { playerCount = 2, placement = 2, opponentElos = [] } = req.body;
      
      const validPlayerCount = Math.max(2, Math.min(5, Number(playerCount) || 2));
      const validPlacement = Math.max(2, Math.min(validPlayerCount, Number(placement) || 2));
      
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const playerElo = currentUser.elo ?? 1000;
      const validOpponentElos = Array.isArray(opponentElos) && opponentElos.length > 0
        ? opponentElos.map((e: any) => Number(e) || 1000)
        : Array(validPlayerCount - 1).fill(1000);
      
      const eloChange = calculateEloChange(playerElo, validOpponentElos, false, validPlacement, validPlayerCount);
      
      const user = await storage.recordGamePlayed(userId, eloChange);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const rank = getEloRank(user.elo ?? 1000);
      res.json({ 
        gamesPlayed: user.gamesPlayed,
        elo: user.elo ?? 1000,
        eloChange,
        rank: rank.name,
        rankColor: rank.color,
      });
    } catch (error) {
      console.error("Record game error:", error);
      res.status(500).json({ message: "Failed to record game" });
    }
  });

  app.get('/api/shop/skins', async (req, res) => {
    try {
      const skins = await storage.getAllSkins();
      let ownedSkinIds: string[] = [];
      let equippedSkinId: string | null = null;
      
      if (req.session?.userId) {
        const userSkins = await storage.getUserSkins(req.session.userId);
        ownedSkinIds = userSkins.map(us => us.skinId);
        const equipped = userSkins.find(us => us.isEquipped);
        equippedSkinId = equipped?.skinId || null;
      }
      
      res.json({ 
        skins: skins.map(skin => ({
          ...skin,
          owned: ownedSkinIds.includes(skin.id),
          equipped: equippedSkinId === skin.id,
        }))
      });
    } catch (error) {
      console.error("Get skins error:", error);
      res.status(500).json({ message: "Failed to fetch skins" });
    }
  });

  app.post('/api/shop/purchase', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { skinId } = req.body;
      
      if (!skinId) {
        return res.status(400).json({ message: "Skin ID required" });
      }
      
      const result = await storage.purchaseSkin(userId, skinId);
      
      if (!result.success) {
        return res.status(400).json({ message: result.error });
      }
      
      res.json({ 
        success: true, 
        coins: result.user?.coins ?? 0,
        message: "Skin purchased successfully!"
      });
    } catch (error) {
      console.error("Purchase skin error:", error);
      res.status(500).json({ message: "Failed to purchase skin" });
    }
  });

  app.get('/api/user/skins', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const userSkins = await storage.getUserSkins(userId);
      const equippedSkin = await storage.getUserEquippedSkin(userId);
      
      res.json({ 
        skins: userSkins,
        equippedSkin: equippedSkin || null,
      });
    } catch (error) {
      console.error("Get user skins error:", error);
      res.status(500).json({ message: "Failed to fetch user skins" });
    }
  });

  app.post('/api/user/skins/equip', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { skinId } = req.body;
      
      if (!skinId) {
        await storage.unequipSkin(userId);
        return res.json({ success: true, message: "Skin unequipped" });
      }
      
      const result = await storage.equipSkin(userId, skinId);
      
      if (!result.success) {
        return res.status(400).json({ message: result.error });
      }
      
      res.json({ success: true, message: "Skin equipped!" });
    } catch (error) {
      console.error("Equip skin error:", error);
      res.status(500).json({ message: "Failed to equip skin" });
    }
  });

  app.get('/api/forge/upgrades', async (req, res) => {
    try {
      if (req.session?.userId) {
        const upgrades = await storage.getUpgradesWithOwnership(req.session.userId);
        const user = await storage.getUser(req.session.userId);
        res.json({ upgrades, coins: user?.coins || 0 });
      } else {
        const upgrades = await storage.getAllCardUpgrades();
        res.json({ upgrades: upgrades.map(u => ({ ...u, owned: false })), coins: 0 });
      }
    } catch (error) {
      console.error("Get upgrades error:", error);
      res.status(500).json({ error: "Failed to fetch upgrades" });
    }
  });

  app.get('/api/forge/my-upgrades', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const userUpgrades = await storage.getUserCardUpgrades(userId);
      res.json({ upgrades: userUpgrades });
    } catch (error) {
      console.error("Get my upgrades error:", error);
      res.status(500).json({ error: "Failed to fetch your upgrades" });
    }
  });

  app.post('/api/forge/purchase', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { upgradeId } = req.body;
      
      if (!upgradeId) {
        return res.status(400).json({ error: "Upgrade ID is required" });
      }
      
      const result = await storage.purchaseCardUpgrade(userId, upgradeId);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      
      const user = await storage.getUser(userId);
      res.json({ success: true, message: "Upgrade purchased!", coins: user?.coins || 0 });
    } catch (error) {
      console.error("Purchase upgrade error:", error);
      res.status(500).json({ error: "Failed to purchase upgrade" });
    }
  });

  app.get('/api/player/deck-assets', async (req, res) => {
    try {
      if (!req.session?.userId) {
        return res.json({ upgrades: [], customCards: [] });
      }
      
      const userId = req.session.userId;
      const assets = await storage.getUserDeckAssets(userId);
      
      const upgradesArray: Array<{
        baseCardName: string;
        upgradedName: string;
        description: string;
        effect: Record<string, unknown>;
        emoji: string;
      }> = [];
      
      assets.upgrades.forEach((upgrade, baseCardName) => {
        upgradesArray.push({
          baseCardName,
          upgradedName: upgrade.upgradedName,
          description: upgrade.description || '',
          effect: upgrade.effect as Record<string, unknown>,
          emoji: upgrade.emoji || '⬆️',
        });
      });
      
      const getCardEmoji = (type: string) => {
        switch(type) {
          case 'attack': return '⚔️';
          case 'healing': return '💚';
          case 'defense': return '🛡️';
          case 'steal': return '🌯';
          case 'special': return '✨';
          case 'wildcard': return '🌈';
          default: return '🎴';
        }
      };
      
      const getCardColor = (type: string) => {
        switch(type) {
          case 'attack': return '#e74c3c';
          case 'healing': return '#27ae60';
          case 'defense': return '#3498db';
          case 'steal': return '#f39c12';
          case 'special': return '#9b59b6';
          case 'wildcard': return '#9b59b6';
          default: return '#555';
        }
      };
      
      const customCardsForDeck = assets.customCards.map(card => ({
        id: card.id,
        name: card.name,
        type: card.cardType,
        description: card.description || '',
        actionCost: card.actionCost || 1,
        effect: {},
        emoji: getCardEmoji(card.cardType),
        color: getCardColor(card.cardType),
        isCustom: true,
        effectDsl: card.effectDsl,
      }));
      
      res.json({ upgrades: upgradesArray, customCards: customCardsForDeck });
    } catch (error) {
      console.error("Get deck assets error:", error);
      res.status(500).json({ error: "Failed to fetch deck assets" });
    }
  });

  app.get('/api/leaderboard', async (req, res) => {
    try {
      const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
      const leaderboard = await storage.getLeaderboard(limit);
      
      const getRankTier = (elo: number) => {
        if (elo >= 2000) return { tier: 'Legend', emoji: '🏆', color: '#ffd700' };
        if (elo >= 1800) return { tier: 'Diamond', emoji: '💎', color: '#b9f2ff' };
        if (elo >= 1600) return { tier: 'Platinum', emoji: '🔷', color: '#e5e4e2' };
        if (elo >= 1400) return { tier: 'Gold', emoji: '🥇', color: '#ffd700' };
        if (elo >= 1200) return { tier: 'Silver', emoji: '🥈', color: '#c0c0c0' };
        if (elo >= 1000) return { tier: 'Bronze', emoji: '🥉', color: '#cd7f32' };
        if (elo >= 800) return { tier: 'Iron', emoji: '⚙️', color: '#6b6b6b' };
        return { tier: 'Unranked', emoji: '📊', color: '#555' };
      };
      
      const leaderboardWithRanks = leaderboard.map((player, index) => ({
        ...player,
        rank: index + 1,
        ...getRankTier(player.elo),
      }));
      
      res.json({ leaderboard: leaderboardWithRanks });
    } catch (error) {
      console.error("Get leaderboard error:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  app.post('/api/custom-cards', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { name, description, cardType, actionCost, blocklyXml, effectCode, effectDsl, useAdvancedCode, submitForReview } = req.body;
      
      if (!name || !cardType || !effectDsl || effectDsl.length === 0) {
        return res.status(400).json({ error: "Name, type, and effects are required" });
      }
      
      const validCardTypes = ['attack', 'defense', 'healing', 'steal', 'special', 'wildcard'];
      if (!validCardTypes.includes(cardType)) {
        return res.status(400).json({ error: "Invalid card type" });
      }
      
      const validation = validateEffectDslServer(effectDsl);
      if (!validation.valid) {
        return res.status(400).json({ error: validation.errors.join(', ') });
      }
      
      const sanitizedName = name.slice(0, 50).trim();
      const sanitizedDescription = description?.slice(0, 200)?.trim() || '';
      
      const card = await storage.createCustomCard({
        creatorId: userId,
        name: sanitizedName,
        description: sanitizedDescription,
        cardType,
        actionCost: Math.min(Math.max(actionCost || 1, 1), 2),
        blocklyXml,
        effectCode,
        effectDsl,
        useAdvancedCode: useAdvancedCode || false,
        status: submitForReview ? 'pending' : 'draft',
      });
      
      res.json({ card });
    } catch (error) {
      console.error("Create custom card error:", error);
      res.status(500).json({ error: "Failed to create card" });
    }
  });

  app.get('/api/custom-cards/my-cards', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const cards = await storage.getUserCustomCards(userId);
      res.json({ cards });
    } catch (error) {
      console.error("Get my cards error:", error);
      res.status(500).json({ error: "Failed to fetch cards" });
    }
  });

  app.get('/api/custom-cards/deck-building', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const cards = await storage.getUserDeckBuildingCards(userId);
      res.json({ cards });
    } catch (error) {
      console.error("Get deck building cards error:", error);
      res.status(500).json({ error: "Failed to fetch cards" });
    }
  });

  app.delete('/api/custom-cards/:id', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const cardId = req.params.id;
      
      const card = await storage.getCustomCard(cardId);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }
      
      if (card.creatorId !== userId) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      if (card.status !== 'draft') {
        return res.status(400).json({ error: "Can only delete draft cards" });
      }
      
      await storage.deleteCustomCard(cardId);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete card error:", error);
      res.status(500).json({ error: "Failed to delete card" });
    }
  });

  app.put('/api/custom-cards/:id', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const cardId = req.params.id;
      const { name, description, cardType, actionCost, blocklyXml, effectCode, effectDsl, useAdvancedCode, status } = req.body;
      
      const card = await storage.getCustomCard(cardId);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }
      
      if (card.creatorId !== userId) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      if (card.status !== 'draft') {
        return res.status(400).json({ error: "Can only edit draft cards" });
      }
      
      if (!name || !cardType || !effectDsl || effectDsl.length === 0) {
        return res.status(400).json({ error: "Name, type, and effects are required" });
      }
      
      const validCardTypes = ['attack', 'defense', 'healing', 'steal', 'special', 'wildcard'];
      if (!validCardTypes.includes(cardType)) {
        return res.status(400).json({ error: "Invalid card type" });
      }
      
      const validation = validateEffectDslServer(effectDsl);
      if (!validation.valid) {
        return res.status(400).json({ error: validation.errors.join(', ') });
      }
      
      const sanitizedName = name.slice(0, 50).trim();
      const sanitizedDescription = description?.slice(0, 200)?.trim() || '';
      
      const updatedCard = await storage.updateCustomCard(cardId, {
        name: sanitizedName,
        description: sanitizedDescription,
        cardType,
        actionCost: Math.min(Math.max(actionCost || 1, 1), 2),
        blocklyXml,
        effectCode,
        effectDsl,
        useAdvancedCode: useAdvancedCode || false,
        status: status === 'pending' ? 'pending' : 'draft',
      });
      
      res.json({ card: updatedCard });
    } catch (error) {
      console.error("Update card error:", error);
      res.status(500).json({ error: "Failed to update card" });
    }
  });

  app.get('/api/custom-cards/pending', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      if (!user?.isAdmin) {
        return res.status(403).json({ error: "Admin access required" });
      }
      const cards = await storage.getPendingCustomCards();
      res.json({ cards });
    } catch (error) {
      console.error("Get pending cards error:", error);
      res.status(500).json({ error: "Failed to fetch pending cards" });
    }
  });

  app.post('/api/custom-cards/:id/review', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      if (!user?.isAdmin) {
        return res.status(403).json({ error: "Admin access required" });
      }
      
      const cardId = req.params.id;
      const { status, notes } = req.body;
      
      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      
      const card = await storage.reviewCustomCard(cardId, userId, status, notes);
      res.json({ card });
    } catch (error) {
      console.error("Review card error:", error);
      res.status(500).json({ error: "Failed to review card" });
    }
  });

  app.get('/api/marketplace', async (req, res) => {
    try {
      const listings = await storage.getActiveListings();
      res.json({ listings });
    } catch (error) {
      console.error("Get marketplace error:", error);
      res.status(500).json({ error: "Failed to fetch marketplace" });
    }
  });

  app.post('/api/marketplace/list', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { cardId, price } = req.body;
      
      if (!cardId || !price || price < 50 || price > 10000) {
        return res.status(400).json({ error: "Valid card ID and price (50-10000) required" });
      }
      
      const card = await storage.getCustomCard(cardId);
      if (!card) {
        return res.status(404).json({ error: "Card not found" });
      }
      
      if (card.creatorId !== userId) {
        return res.status(403).json({ error: "Not authorized" });
      }
      
      if (card.status !== 'approved') {
        return res.status(400).json({ error: "Card must be approved before listing" });
      }
      
      const listing = await storage.createMarketplaceListing({
        cardId,
        sellerId: userId,
        price,
      });
      
      res.json({ listing });
    } catch (error) {
      console.error("Create listing error:", error);
      res.status(500).json({ error: "Failed to create listing" });
    }
  });

  app.post('/api/marketplace/purchase', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const { listingId } = req.body;
      
      if (!listingId) {
        return res.status(400).json({ error: "Listing ID required" });
      }
      
      const result = await storage.purchaseCustomCard(userId, listingId);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      
      res.json({ success: true, message: "Card purchased!" });
    } catch (error) {
      console.error("Purchase card error:", error);
      res.status(500).json({ error: "Failed to purchase card" });
    }
  });

  app.get('/api/user/custom-cards', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const ownedCards = await storage.getUserOwnedCustomCards(userId);
      const createdCards = await storage.getUserCustomCards(userId);
      res.json({ ownedCards, createdCards });
    } catch (error) {
      console.error("Get user custom cards error:", error);
      res.status(500).json({ error: "Failed to fetch cards" });
    }
  });

  app.post('/api/games', isAuthenticated, async (req, res) => {
    try {
      const { maxPlayers = 4, rules } = req.body;
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const joinCode = generateJoinCode();
      const gameRules: RulesConfig = rules ? { ...DEFAULT_RULES, ...rules } : DEFAULT_RULES;

      const game = await storage.createGame({
        hostUserId: userId,
        maxPlayers,
        joinCode,
        rulesJson: gameRules,
        status: "waiting",
      });

      await storage.addGamePlayer({
        gameId: game.id,
        userId,
        seatIndex: 0,
        isCpu: false,
        isHost: true,
        playerName: user.displayName || user.username,
        avatar: user.avatar,
      });

      res.json({ game: { ...game, players: [{ userId, name: user.displayName || user.username, isHost: true }] } });
    } catch (error) {
      console.error("Create game error:", error);
      res.status(500).json({ message: "Failed to create game" });
    }
  });

  app.get('/api/games', async (req, res) => {
    try {
      const games = await storage.getWaitingGames();
      res.json({ games });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch games" });
    }
  });

  app.post('/api/cpu-chat', async (req, res) => {
    try {
      const { cpuName, cpuBeans, cpuStatus, cpuHand, opponents, pot, can, actionType, lastAction } = req.body;
      
      const mockPlayer = {
        id: 'cpu-offline',
        name: cpuName || 'CPU',
        beans: cpuBeans || 10,
        hand: (cpuHand || []).map((name: string) => ({ name })),
        status: cpuStatus || 'alive',
        isHuman: false,
        isCpu: true,
        avatar: '🤖',
        isConnected: true,
      };
      
      const mockState = {
        id: 'offline-game',
        players: [
          mockPlayer,
          ...(opponents || []).map((o: any, i: number) => ({
            id: `opponent-${i}`,
            name: o.name,
            beans: o.beans,
            status: o.status,
            hand: [],
            isHuman: true,
            isCpu: false,
            avatar: '👤',
            isConnected: true,
          })),
        ],
        currentPlayerIndex: 0,
        pot: pot || 0,
        can: can || 50,
        deck: [],
        discardPile: [],
        phase: 'action' as const,
        actionsRemaining: 2,
        turnNumber: 1,
        winner: null,
        pendingDefense: null,
        rules: DEFAULT_RULES,
      };

      const message = await generateCpuChatMessage(
        mockState as any,
        mockPlayer as any,
        actionType || 'chat',
        lastAction
      );

      res.json({ message });
    } catch (error) {
      console.error('CPU chat error:', error);
      res.json({ message: "Let's play! 🎮" });
    }
  });

  app.post('/api/matchmaking/join', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const existingLobbyId = playerToLobby.get(userId);
      if (existingLobbyId) {
        const lobby = matchmakingLobbies.get(existingLobbyId);
        if (lobby) {
          return res.json({ 
            lobbyId: existingLobbyId,
            players: lobby.players.map(p => ({
              odId: p.odId,
              displayName: p.displayName,
              avatar: p.avatar,
              elo: p.elo,
            })),
            timeRemaining: Math.max(0, MATCHMAKING_TIMEOUT_MS - (Date.now() - lobby.createdAt)),
          });
        }
      }

      let targetLobby: MatchmakingLobby | null = null;
      
      for (const [lobbyId, lobby] of matchmakingLobbies.entries()) {
        if (lobby.players.length < MAX_PLAYERS && !lobby.gameId) {
          targetLobby = lobby;
          break;
        }
      }

      if (!targetLobby) {
        const lobbyId = uuidv4();
        targetLobby = {
          id: lobbyId,
          players: [],
          maxPlayers: MAX_PLAYERS,
          createdAt: Date.now(),
        };
        matchmakingLobbies.set(lobbyId, targetLobby);

        targetLobby.timeoutId = setTimeout(async () => {
          const lobby = matchmakingLobbies.get(lobbyId);
          if (lobby && lobby.players.length >= 1 && !lobby.gameId) {
            await startMatchmakingGame(lobbyId);
          }
        }, MATCHMAKING_TIMEOUT_MS);
      }

      const newPlayer: MatchmakingEntry = {
        odId: userId,
        displayName: user.displayName || user.username,
        avatar: user.avatar ?? undefined,
        elo: user.elo ?? 1000,
        joinedAt: Date.now(),
      };

      targetLobby.players.push(newPlayer);
      playerToLobby.set(userId, targetLobby.id);

      broadcastToMatchmakingLobby(targetLobby.id, {
        type: 'matchmaking_player_joined',
        player: {
          odId: newPlayer.odId,
          displayName: newPlayer.displayName,
          avatar: newPlayer.avatar,
          elo: newPlayer.elo,
        },
        playerCount: targetLobby.players.length,
      });

      if (targetLobby.players.length >= MAX_PLAYERS) {
        await startMatchmakingGame(targetLobby.id);
      }

      res.json({ 
        lobbyId: targetLobby.id,
        players: targetLobby.players.map(p => ({
          odId: p.odId,
          displayName: p.displayName,
          avatar: p.avatar,
          elo: p.elo,
        })),
        timeRemaining: Math.max(0, MATCHMAKING_TIMEOUT_MS - (Date.now() - targetLobby.createdAt)),
      });
    } catch (error) {
      console.error('Matchmaking join error:', error);
      res.status(500).json({ message: "Failed to join matchmaking" });
    }
  });

  app.post('/api/matchmaking/leave', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const lobbyId = playerToLobby.get(userId);
      
      if (!lobbyId) {
        return res.json({ success: true });
      }

      const lobby = matchmakingLobbies.get(lobbyId);
      if (lobby) {
        lobby.players = lobby.players.filter(p => p.odId !== userId);
        
        broadcastToMatchmakingLobby(lobbyId, {
          type: 'matchmaking_player_left',
          odId: userId,
          playerCount: lobby.players.length,
        });

        if (lobby.players.length === 0) {
          if (lobby.timeoutId) {
            clearTimeout(lobby.timeoutId);
          }
          matchmakingLobbies.delete(lobbyId);
        }
      }
      
      playerToLobby.delete(userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Matchmaking leave error:', error);
      res.status(500).json({ message: "Failed to leave matchmaking" });
    }
  });

  app.get('/api/matchmaking/status', isAuthenticated, async (req, res) => {
    try {
      const userId = req.session.userId!;
      
      const gameReadyId = playerToGameReady.get(userId);
      if (gameReadyId) {
        playerToGameReady.delete(userId);
        return res.json({
          inQueue: false,
          gameReady: true,
          gameId: gameReadyId,
        });
      }
      
      const lobbyId = playerToLobby.get(userId);
      
      if (!lobbyId) {
        return res.json({ inQueue: false });
      }

      const lobby = matchmakingLobbies.get(lobbyId);
      if (!lobby) {
        playerToLobby.delete(userId);
        return res.json({ inQueue: false });
      }

      if (lobby.gameId) {
        return res.json({
          inQueue: false,
          gameReady: true,
          gameId: lobby.gameId,
        });
      }

      res.json({
        inQueue: true,
        lobbyId,
        players: lobby.players.map(p => ({
          odId: p.odId,
          displayName: p.displayName,
          avatar: p.avatar,
          elo: p.elo,
        })),
        timeRemaining: Math.max(0, MATCHMAKING_TIMEOUT_MS - (Date.now() - lobby.createdAt)),
      });
    } catch (error) {
      console.error('Matchmaking status error:', error);
      res.status(500).json({ message: "Failed to get matchmaking status" });
    }
  });

  app.get('/api/games/:id', async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      const players = await storage.getGamePlayers(game.id);
      
      if (game.status === 'active') {
        const gameState = activeGames.get(game.id);
        if (gameState) {
          const userId = req.session?.userId;
          return res.json({ 
            game: { ...game, players },
            gameState: getPublicGameState(gameState, userId)
          });
        }
      }
      
      res.json({ game: { ...game, players } });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch game" });
    }
  });

  app.post('/api/games/join', isAuthenticated, async (req, res) => {
    try {
      const { joinCode } = req.body;
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const game = await storage.getGameByJoinCode(joinCode);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (game.status !== "waiting") {
        return res.status(400).json({ message: "Game already started" });
      }

      const players = await storage.getGamePlayers(game.id);
      if (players.length >= game.maxPlayers) {
        return res.status(400).json({ message: "Game is full" });
      }

      const alreadyJoined = players.some(p => p.userId === userId);
      if (alreadyJoined) {
        return res.status(400).json({ message: "Already in this game" });
      }

      await storage.addGamePlayer({
        gameId: game.id,
        userId,
        seatIndex: players.length,
        isCpu: false,
        isHost: false,
        playerName: user.displayName || user.username,
        avatar: user.avatar,
      });

      await storage.updateGame(game.id, { currentPlayers: players.length + 1 });

      broadcastToGame(game.id, { 
        type: 'player_joined', 
        player: { userId, name: user.displayName || user.username } 
      });

      const updatedPlayers = await storage.getGamePlayers(game.id);
      res.json({ game: { ...game, players: updatedPlayers } });
    } catch (error) {
      console.error("Join game error:", error);
      res.status(500).json({ message: "Failed to join game" });
    }
  });

  app.post('/api/games/:id/add-cpu', isAuthenticated, async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (game.hostUserId !== req.session.userId) {
        return res.status(403).json({ message: "Only host can add CPU players" });
      }

      const players = await storage.getGamePlayers(game.id);
      if (players.length >= game.maxPlayers) {
        return res.status(400).json({ message: "Game is full" });
      }

      const cpuNames = ['Bean Bot', 'Roast Master', 'Can Crusher', 'Spoon Slinger', 'Pot Grabber'];
      const cpuAvatars = ['🤖', '🔥', '🥫', '🥄', '💰'];
      const cpuIndex = players.filter(p => p.isCpu).length;

      await storage.addGamePlayer({
        gameId: game.id,
        seatIndex: players.length,
        isCpu: true,
        isHost: false,
        playerName: cpuNames[cpuIndex % cpuNames.length],
        avatar: cpuAvatars[cpuIndex % cpuAvatars.length],
      });

      await storage.updateGame(game.id, { currentPlayers: players.length + 1 });

      broadcastToGame(game.id, { type: 'player_joined', player: { name: cpuNames[cpuIndex % cpuNames.length], isCpu: true } });

      const updatedPlayers = await storage.getGamePlayers(game.id);
      res.json({ game: { ...game, players: updatedPlayers } });
    } catch (error) {
      res.status(500).json({ message: "Failed to add CPU" });
    }
  });

  app.post('/api/games/:id/start', isAuthenticated, async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }

      if (game.hostUserId !== req.session.userId) {
        return res.status(403).json({ message: "Only host can start the game" });
      }

      const players = await storage.getGamePlayers(game.id);
      if (players.length < 2) {
        return res.status(400).json({ message: "Need at least 2 players" });
      }

      const rules = (game.rulesJson as RulesConfig) || DEFAULT_RULES;
      
      if (rules.customCardIds && rules.customCardIds.length > 0) {
        const customCardData: RulesConfig['customCards'] = [];
        for (const cardId of rules.customCardIds) {
          const dbCard = await storage.getCustomCard(cardId);
          if (dbCard && dbCard.status === 'approved') {
            customCardData.push({
              id: dbCard.id,
              name: dbCard.name,
              type: dbCard.cardType,
              description: dbCard.description || '',
              actionCost: dbCard.actionCost,
              effect: {},
              emoji: dbCard.cardType === 'attack' ? '⚔️' :
                     dbCard.cardType === 'healing' ? '💚' :
                     dbCard.cardType === 'defense' ? '🛡️' :
                     dbCard.cardType === 'steal' ? '🌯' :
                     dbCard.cardType === 'special' ? '✨' : '🌈',
              color: dbCard.cardType === 'attack' ? '#e74c3c' :
                     dbCard.cardType === 'healing' ? '#27ae60' :
                     dbCard.cardType === 'defense' ? '#3498db' :
                     dbCard.cardType === 'steal' ? '#f39c12' :
                     dbCard.cardType === 'special' ? '#9b59b6' : '#9b59b6',
              isCustom: true,
              effectDsl: dbCard.effectDsl as any[],
            });
          }
        }
        rules.customCards = customCardData;
      }
      
      const playerInfos = players.map(p => ({
        name: p.playerName,
        userId: p.userId || undefined,
        isCpu: p.isCpu,
        avatar: p.avatar || undefined,
      }));

      const playerUpgrades = new Map<string, { upgradedName: string; description: string; effect: Record<string, unknown>; emoji: string }>();
      
      if (!rules.disableUpgradedCards) {
        const hostAssets = await storage.getUserDeckAssets(req.session.userId!);
        hostAssets.upgrades.forEach((upgrade, baseCardName) => {
          playerUpgrades.set(baseCardName, {
            upgradedName: upgrade.upgradedName,
            description: upgrade.description || '',
            effect: upgrade.effect as Record<string, unknown>,
            emoji: upgrade.emoji || '⬆️',
          });
        });
      }

      rules.customCards = [];
      rules.customCardIds = [];

      const gameState = initializeServerGame(game.id, playerInfos, rules, playerUpgrades);
      activeGames.set(game.id, gameState);

      await storage.updateGame(game.id, { 
        status: "active", 
        startedAt: new Date(),
        gameStateJson: gameState,
      });

      playerConnections.forEach((conn) => {
        if (conn.gameId === game.id && conn.ws.readyState === WebSocket.OPEN) {
          conn.ws.send(JSON.stringify({ 
            type: 'game_started', 
            gameState: getPublicGameState(gameState, conn.userId) 
          }));
        }
      });

      const cpuPlayers = gameState.players.filter(p => p.isCpu);
      cpuPlayers.forEach((cpu, index) => {
        setTimeout(() => {
          sendCpuChatMessage(game.id, gameState, cpu, 'chat');
        }, 1000 + index * 800);
      });

      const hostUserId = req.session.userId!;
      res.json({ gameState: getPublicGameState(gameState, hostUserId) });
    } catch (error) {
      console.error("Start game error:", error);
      res.status(500).json({ message: "Failed to start game" });
    }
  });

  const httpServer = createServer(app);

  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws, req) => {
    let userId: string | null = null;
    let gameId: string | null = null;
    const connectionId = uuidv4();

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());

        switch (data.type) {
          case 'authenticate':
            userId = data.userId;
            gameId = data.gameId;
            if (userId && gameId) {
              playerConnections.set(connectionId, { ws, gameId, userId });
              
              const gameState = activeGames.get(gameId);
              if (gameState) {
                ws.send(JSON.stringify({ 
                  type: 'game_state', 
                  gameState: getPublicGameState(gameState, userId) 
                }));
              }
            }
            break;

          case 'game_action':
            if (!gameId || !userId) break;
            const state = activeGames.get(gameId);
            if (!state) break;

            const action = data.action;
            let result: { success: boolean; error?: string; log?: string } = { success: false };

            if (action.type === 'draw') {
              result = executeDrawCard(state, userId);
            } else if (action.type === 'play_card') {
              result = executePlayCard(state, userId, action.cardId, action.targetId);
            } else if (action.type === 'defense') {
              result = executeDefense(state, userId, action.cardId || null);
            } else if (action.type === 'skip_defense') {
              result = executeDefense(state, userId, null);
            } else if (action.type === 'end_turn') {
              result = executeEndTurn(state, userId);
            }

            if (result.success) {
              const broadcastState = () => {
                playerConnections.forEach((conn) => {
                  if (conn.gameId === gameId && conn.ws.readyState === WebSocket.OPEN) {
                    conn.ws.send(JSON.stringify({ 
                      type: 'game_state_update', 
                      gameState: getPublicGameState(state, conn.userId),
                      log: result.log,
                    }));
                  }
                });
              };
              
              broadcastState();

              const runCpuTurns = () => {
                const currentPlayer = state.players[state.currentPlayerIndex];
                if (currentPlayer && currentPlayer.isCpu && state.phase !== 'gameOver' && !state.pendingDefense) {
                  setTimeout(() => {
                    sendCpuChatMessage(gameId!, state, currentPlayer, 'turn_start');
                    
                    setTimeout(() => {
                      const cpuResults = executeCpuTurn(state);
                      if (cpuResults.length > 0) {
                        broadcastState();
                        runCpuTurns();
                      }
                    }, 800);
                  }, 500);
                }
              };
              
              runCpuTurns();
            } else if (result.error) {
              ws.send(JSON.stringify({ type: 'action_error', error: result.error }));
            }
            break;

          case 'ping':
            ws.send(JSON.stringify({ type: 'pong' }));
            break;

          case 'chat_message':
            if (!gameId || !userId) break;
            const chatState = activeGames.get(gameId);
            if (!chatState) break;

            const sender = chatState.players.find(p => p.userId === userId);
            if (!sender) break;

            const chatMsg = {
              id: uuidv4(),
              playerId: userId,
              playerName: sender.name,
              message: data.message.slice(0, 200),
              timestamp: Date.now(),
            };

            playerConnections.forEach((conn) => {
              if (conn.gameId === gameId && conn.ws.readyState === WebSocket.OPEN) {
                conn.ws.send(JSON.stringify({ 
                  type: 'chat_message',
                  message: chatMsg,
                }));
              }
            });
            break;
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on('close', () => {
      playerConnections.delete(connectionId);
      if (gameId && userId) {
        broadcastToGame(gameId, { type: 'player_disconnected', playerId: userId }, userId);
      }
    });
  });

  return httpServer;
}
