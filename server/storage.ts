import {
  users,
  games,
  gamePlayers,
  cardSkins,
  userSkins,
  customCards,
  marketplaceListings,
  userCustomCards,
  cardUpgrades,
  userCardUpgrades,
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
  type CustomCard,
  type InsertCustomCard,
  type MarketplaceListing,
  type InsertMarketplaceListing,
  type UserCustomCard,
  type CardUpgrade,
  type InsertCardUpgrade,
  type UserCardUpgrade,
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
  getLeaderboard(limit?: number): Promise<{ id: string; username: string; elo: number; peakElo: number; wins: number; gamesPlayed: number }[]>;
  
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

  async createCustomCard(card: InsertCustomCard): Promise<CustomCard> {
    const [newCard] = await db.insert(customCards).values(card).returning();
    return newCard;
  }

  async getCustomCard(id: string): Promise<CustomCard | undefined> {
    const [card] = await db.select().from(customCards).where(eq(customCards.id, id));
    return card;
  }

  async getUserCustomCards(userId: string): Promise<CustomCard[]> {
    return await db.select().from(customCards).where(eq(customCards.creatorId, userId)).orderBy(desc(customCards.createdAt));
  }

  async updateCustomCard(id: string, updates: Partial<InsertCustomCard>): Promise<CustomCard | undefined> {
    const [card] = await db.update(customCards).set({ ...updates, updatedAt: new Date() }).where(eq(customCards.id, id)).returning();
    return card;
  }

  async deleteCustomCard(id: string): Promise<void> {
    await db.delete(customCards).where(eq(customCards.id, id));
  }

  async getPendingCustomCards(): Promise<CustomCard[]> {
    return await db.select().from(customCards).where(eq(customCards.status, 'pending')).orderBy(customCards.createdAt);
  }

  async getApprovedCustomCards(): Promise<CustomCard[]> {
    return await db.select().from(customCards).where(eq(customCards.status, 'approved')).orderBy(desc(customCards.timesUsed));
  }

  async reviewCustomCard(id: string, reviewerId: string, status: 'approved' | 'rejected', notes?: string): Promise<CustomCard | undefined> {
    const [card] = await db.update(customCards).set({
      status,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
      reviewNotes: notes,
    }).where(eq(customCards.id, id)).returning();
    return card;
  }

  async createMarketplaceListing(listing: InsertMarketplaceListing): Promise<MarketplaceListing> {
    const [newListing] = await db.insert(marketplaceListings).values(listing).returning();
    return newListing;
  }

  async getActiveListings(): Promise<(MarketplaceListing & { card: CustomCard; seller: User })[]> {
    const results = await db
      .select()
      .from(marketplaceListings)
      .innerJoin(customCards, eq(marketplaceListings.cardId, customCards.id))
      .innerJoin(users, eq(marketplaceListings.sellerId, users.id))
      .where(eq(marketplaceListings.isActive, true))
      .orderBy(desc(marketplaceListings.createdAt));
    
    return results.map(r => ({
      ...r.marketplace_listings,
      card: r.custom_cards,
      seller: r.users,
    }));
  }

  async getListing(id: string): Promise<MarketplaceListing | undefined> {
    const [listing] = await db.select().from(marketplaceListings).where(eq(marketplaceListings.id, id));
    return listing;
  }

  async purchaseCustomCard(buyerId: string, listingId: string): Promise<{ success: boolean; error?: string }> {
    const listing = await this.getListing(listingId);
    if (!listing || !listing.isActive) return { success: false, error: 'Listing not found or inactive' };

    const buyer = await this.getUser(buyerId);
    if (!buyer) return { success: false, error: 'Buyer not found' };

    if ((buyer.coins || 0) < listing.price) {
      return { success: false, error: 'Not enough coins' };
    }

    const existingOwnership = await db.select().from(userCustomCards)
      .where(and(eq(userCustomCards.userId, buyerId), eq(userCustomCards.cardId, listing.cardId)));
    if (existingOwnership.length > 0) {
      return { success: false, error: 'You already own this card' };
    }

    await db.insert(userCustomCards).values({
      userId: buyerId,
      cardId: listing.cardId,
      purchasePrice: listing.price,
    });

    await db.update(users).set({ coins: sql`COALESCE(${users.coins}, 0) - ${listing.price}` }).where(eq(users.id, buyerId));
    await db.update(users).set({ coins: sql`COALESCE(${users.coins}, 0) + ${listing.price}` }).where(eq(users.id, listing.sellerId));
    await db.update(marketplaceListings).set({ salesCount: sql`${marketplaceListings.salesCount} + 1` }).where(eq(marketplaceListings.id, listingId));

    return { success: true };
  }

  async getUserOwnedCustomCards(userId: string): Promise<CustomCard[]> {
    const results = await db
      .select({ card: customCards })
      .from(userCustomCards)
      .innerJoin(customCards, eq(userCustomCards.cardId, customCards.id))
      .where(eq(userCustomCards.userId, userId));
    
    return results.map(r => r.card);
  }

  async getUserDeckBuildingCards(userId: string): Promise<CustomCard[]> {
    const ownApproved = await db.select().from(customCards)
      .where(and(eq(customCards.creatorId, userId), eq(customCards.status, 'approved')));
    
    const purchased = await this.getUserOwnedCustomCards(userId);
    
    const cardMap = new Map<string, CustomCard>();
    for (const card of ownApproved) cardMap.set(card.id, card);
    for (const card of purchased) cardMap.set(card.id, card);
    
    return Array.from(cardMap.values());
  }

  async getAllCardUpgrades(): Promise<CardUpgrade[]> {
    return await db.select().from(cardUpgrades).orderBy(cardUpgrades.baseCardName, cardUpgrades.upgradeLevel);
  }

  async getCardUpgrade(id: string): Promise<CardUpgrade | undefined> {
    const [upgrade] = await db.select().from(cardUpgrades).where(eq(cardUpgrades.id, id));
    return upgrade;
  }

  async createCardUpgrade(upgrade: InsertCardUpgrade): Promise<CardUpgrade> {
    const [created] = await db.insert(cardUpgrades).values(upgrade).returning();
    return created;
  }

  async getUserCardUpgrades(userId: string): Promise<(UserCardUpgrade & { upgrade: CardUpgrade })[]> {
    const results = await db
      .select({ userUpgrade: userCardUpgrades, upgrade: cardUpgrades })
      .from(userCardUpgrades)
      .innerJoin(cardUpgrades, eq(userCardUpgrades.upgradeId, cardUpgrades.id))
      .where(eq(userCardUpgrades.userId, userId));
    
    return results.map(r => ({ ...r.userUpgrade, upgrade: r.upgrade }));
  }

  async hasUserPurchasedUpgrade(userId: string, upgradeId: string): Promise<boolean> {
    const [existing] = await db.select().from(userCardUpgrades)
      .where(and(eq(userCardUpgrades.userId, userId), eq(userCardUpgrades.upgradeId, upgradeId)));
    return !!existing;
  }

  async purchaseCardUpgrade(userId: string, upgradeId: string): Promise<{ success: boolean; error?: string }> {
    const upgrade = await this.getCardUpgrade(upgradeId);
    if (!upgrade) return { success: false, error: 'Upgrade not found' };

    const user = await this.getUser(userId);
    if (!user) return { success: false, error: 'User not found' };

    if ((user.coins || 0) < upgrade.price) {
      return { success: false, error: 'Not enough coins' };
    }

    const alreadyOwned = await this.hasUserPurchasedUpgrade(userId, upgradeId);
    if (alreadyOwned) {
      return { success: false, error: 'You already own this upgrade' };
    }

    await db.insert(userCardUpgrades).values({
      userId,
      upgradeId,
    });

    await db.update(users).set({ coins: sql`COALESCE(${users.coins}, 0) - ${upgrade.price}` }).where(eq(users.id, userId));

    return { success: true };
  }

  async getUpgradesWithOwnership(userId: string): Promise<(CardUpgrade & { owned: boolean })[]> {
    const allUpgrades = await this.getAllCardUpgrades();
    const userUpgrades = await this.getUserCardUpgrades(userId);
    const ownedIds = new Set(userUpgrades.map(u => u.upgradeId));
    
    return allUpgrades.map(upgrade => ({
      ...upgrade,
      owned: ownedIds.has(upgrade.id),
    }));
  }

  async getUserDeckAssets(userId: string): Promise<{
    upgrades: Map<string, CardUpgrade>;
    customCards: CustomCard[];
  }> {
    const userUpgrades = await this.getUserCardUpgrades(userId);
    
    const upgradesByBaseCard = new Map<string, CardUpgrade>();
    for (const item of userUpgrades) {
      const existing = upgradesByBaseCard.get(item.upgrade.baseCardName);
      if (!existing || item.upgrade.upgradeLevel > existing.upgradeLevel) {
        upgradesByBaseCard.set(item.upgrade.baseCardName, item.upgrade);
      }
    }
    
    const deckBuildingCards = await this.getUserDeckBuildingCards(userId);
    
    return {
      upgrades: upgradesByBaseCard,
      customCards: deckBuildingCards,
    };
  }

  async getLeaderboard(limit: number = 50): Promise<{ id: string; username: string; elo: number; peakElo: number; wins: number; gamesPlayed: number }[]> {
    const results = await db
      .select({
        id: users.id,
        username: users.username,
        elo: users.elo,
        peakElo: users.peakElo,
        gamesWon: users.gamesWon,
        gamesPlayed: users.gamesPlayed,
      })
      .from(users)
      .orderBy(desc(users.elo))
      .limit(limit);
    
    return results.map(r => ({
      id: r.id,
      username: r.username,
      elo: r.elo ?? 1000,
      peakElo: r.peakElo ?? 1000,
      wins: r.gamesWon ?? 0,
      gamesPlayed: r.gamesPlayed ?? 0,
    }));
  }
}

export const storage = new DatabaseStorage();
