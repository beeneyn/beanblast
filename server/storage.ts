import {
  users,
  games,
  gamePlayers,
  cardSkins,
  userSkins,
  type User,
  type UpsertUser,
  type Game,
  type InsertGame,
  type GamePlayer,
  type InsertGamePlayer,
  type CardSkin,
  type InsertCardSkin,
  type UserSkin,
  type InsertUserSkin,
} from "../shared/schema";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStats(id: string, stats: { gamesPlayed?: number; gamesWon?: number; coins?: number }): Promise<User | undefined>;
  addCoins(id: string, amount: number): Promise<User | undefined>;
  recordWin(id: string, coinsEarned: number, eloChange: number): Promise<User | undefined>;
  recordGamePlayed(id: string, eloChange: number): Promise<User | undefined>;
  updateElo(id: string, newElo: number): Promise<User | undefined>;
  getLeaderboard(limit?: number): Promise<User[]>;
  
  createGame(game: InsertGame): Promise<Game>;
  getGame(id: string): Promise<Game | undefined>;
  getGameByJoinCode(joinCode: string): Promise<Game | undefined>;
  updateGame(id: string, updates: Partial<InsertGame>): Promise<Game | undefined>;
  getWaitingGames(): Promise<Game[]>;
  
  addGamePlayer(player: InsertGamePlayer): Promise<GamePlayer>;
  getGamePlayers(gameId: string): Promise<GamePlayer[]>;
  removeGamePlayer(id: string): Promise<void>;
  updateGamePlayer(id: string, updates: Partial<InsertGamePlayer>): Promise<GamePlayer | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStats(id: string, stats: { gamesPlayed?: number; gamesWon?: number; coins?: number }): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...stats, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async addCoins(id: string, amount: number): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ 
        coins: sql`COALESCE(${users.coins}, 0) + ${amount}`,
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async recordWin(id: string, coinsEarned: number, eloChange: number = 0): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ 
        gamesWon: sql`COALESCE(${users.gamesWon}, 0) + 1`,
        gamesPlayed: sql`COALESCE(${users.gamesPlayed}, 0) + 1`,
        coins: sql`COALESCE(${users.coins}, 0) + ${coinsEarned}`,
        elo: sql`GREATEST(100, COALESCE(${users.elo}, 1000) + ${eloChange})`,
        peakElo: sql`GREATEST(COALESCE(${users.peakElo}, 1000), GREATEST(100, COALESCE(${users.elo}, 1000) + ${eloChange}))`,
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async recordGamePlayed(id: string, eloChange: number = 0): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ 
        gamesPlayed: sql`COALESCE(${users.gamesPlayed}, 0) + 1`,
        elo: sql`GREATEST(100, COALESCE(${users.elo}, 1000) + ${eloChange})`,
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateElo(id: string, newElo: number): Promise<User | undefined> {
    const safeElo = Math.max(100, Math.round(newElo));
    const [user] = await db
      .update(users)
      .set({ 
        elo: safeElo,
        peakElo: sql`GREATEST(COALESCE(${users.peakElo}, 1000), ${safeElo})`,
        updatedAt: new Date() 
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getLeaderboard(limit: number = 100): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.elo))
      .limit(limit);
  }

  async createGame(gameData: InsertGame): Promise<Game> {
    const [game] = await db
      .insert(games)
      .values(gameData)
      .returning();
    return game;
  }

  async getGame(id: string): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.id, id));
    return game;
  }

  async getGameByJoinCode(joinCode: string): Promise<Game | undefined> {
    const [game] = await db.select().from(games).where(eq(games.joinCode, joinCode));
    return game;
  }

  async updateGame(id: string, updates: Partial<InsertGame>): Promise<Game | undefined> {
    const [game] = await db
      .update(games)
      .set(updates)
      .where(eq(games.id, id))
      .returning();
    return game;
  }

  async getWaitingGames(): Promise<Game[]> {
    return await db
      .select()
      .from(games)
      .where(eq(games.status, "waiting"))
      .orderBy(desc(games.createdAt));
  }

  async addGamePlayer(playerData: InsertGamePlayer): Promise<GamePlayer> {
    const [player] = await db
      .insert(gamePlayers)
      .values(playerData)
      .returning();
    return player;
  }

  async getGamePlayers(gameId: string): Promise<GamePlayer[]> {
    return await db
      .select()
      .from(gamePlayers)
      .where(eq(gamePlayers.gameId, gameId));
  }

  async removeGamePlayer(id: string): Promise<void> {
    await db.delete(gamePlayers).where(eq(gamePlayers.id, id));
  }

  async updateGamePlayer(id: string, updates: Partial<InsertGamePlayer>): Promise<GamePlayer | undefined> {
    const [player] = await db
      .update(gamePlayers)
      .set(updates)
      .where(eq(gamePlayers.id, id))
      .returning();
    return player;
  }

  async getAllSkins(): Promise<CardSkin[]> {
    return await db.select().from(cardSkins).orderBy(cardSkins.price);
  }

  async getSkin(id: string): Promise<CardSkin | undefined> {
    const [skin] = await db.select().from(cardSkins).where(eq(cardSkins.id, id));
    return skin;
  }

  async createSkin(skinData: InsertCardSkin): Promise<CardSkin> {
    const [skin] = await db.insert(cardSkins).values(skinData).returning();
    return skin;
  }

  async getUserSkins(userId: string): Promise<(UserSkin & { skin: CardSkin })[]> {
    const results = await db
      .select()
      .from(userSkins)
      .innerJoin(cardSkins, eq(userSkins.skinId, cardSkins.id))
      .where(eq(userSkins.userId, userId));
    
    return results.map(r => ({
      ...r.user_skins,
      skin: r.card_skins,
    }));
  }

  async getUserEquippedSkin(userId: string): Promise<CardSkin | undefined> {
    const [result] = await db
      .select()
      .from(userSkins)
      .innerJoin(cardSkins, eq(userSkins.skinId, cardSkins.id))
      .where(and(eq(userSkins.userId, userId), eq(userSkins.isEquipped, true)));
    
    return result?.card_skins;
  }

  async userOwnsSkin(userId: string, skinId: string): Promise<boolean> {
    const [result] = await db
      .select()
      .from(userSkins)
      .where(and(eq(userSkins.userId, userId), eq(userSkins.skinId, skinId)));
    return !!result;
  }

  async purchaseSkin(userId: string, skinId: string): Promise<{ success: boolean; error?: string; user?: User }> {
    const skin = await this.getSkin(skinId);
    if (!skin) return { success: false, error: 'Skin not found' };

    const user = await this.getUser(userId);
    if (!user) return { success: false, error: 'User not found' };

    if ((user.coins || 0) < skin.price) {
      return { success: false, error: 'Not enough coins' };
    }

    const alreadyOwns = await this.userOwnsSkin(userId, skinId);
    if (alreadyOwns) {
      return { success: false, error: 'Already owned' };
    }

    await db.insert(userSkins).values({ userId, skinId, isEquipped: false });
    
    const [updatedUser] = await db
      .update(users)
      .set({ coins: sql`COALESCE(${users.coins}, 0) - ${skin.price}` })
      .where(eq(users.id, userId))
      .returning();

    return { success: true, user: updatedUser };
  }

  async equipSkin(userId: string, skinId: string): Promise<{ success: boolean; error?: string }> {
    const owns = await this.userOwnsSkin(userId, skinId);
    if (!owns) return { success: false, error: 'Skin not owned' };

    await db
      .update(userSkins)
      .set({ isEquipped: false })
      .where(eq(userSkins.userId, userId));

    await db
      .update(userSkins)
      .set({ isEquipped: true })
      .where(and(eq(userSkins.userId, userId), eq(userSkins.skinId, skinId)));

    return { success: true };
  }

  async unequipSkin(userId: string): Promise<void> {
    await db
      .update(userSkins)
      .set({ isEquipped: false })
      .where(eq(userSkins.userId, userId));
  }
}

export const storage = new DatabaseStorage();
