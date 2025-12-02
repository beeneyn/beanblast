import {
  users,
  games,
  gamePlayers,
  type User,
  type UpsertUser,
  type Game,
  type InsertGame,
  type GamePlayer,
  type InsertGamePlayer,
} from "../shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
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
}

export const storage = new DatabaseStorage();
