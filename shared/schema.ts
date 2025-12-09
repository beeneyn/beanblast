import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  boolean,
  text,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  username: varchar("username").unique().notNull(),
  passwordHash: varchar("password_hash").notNull(),
  displayName: varchar("display_name"),
  avatar: varchar("avatar"),
  gamesPlayed: integer("games_played").default(0),
  gamesWon: integer("games_won").default(0),
  coins: integer("coins").default(100),
  elo: integer("elo").default(1000),
  peakElo: integer("peak_elo").default(1000),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const games = pgTable("games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  status: varchar("status", { enum: ["waiting", "active", "finished"] }).default("waiting").notNull(),
  mode: varchar("mode").default("normal").notNull(),
  rulesJson: jsonb("rules_json"),
  hostUserId: varchar("host_user_id").references(() => users.id),
  maxPlayers: integer("max_players").default(4).notNull(),
  currentPlayers: integer("current_players").default(1).notNull(),
  joinCode: varchar("join_code").unique(),
  winnerId: varchar("winner_id").references(() => users.id),
  gameStateJson: jsonb("game_state_json"),
  createdAt: timestamp("created_at").defaultNow(),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
});

export const gamePlayers = pgTable("game_players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameId: varchar("game_id").references(() => games.id).notNull(),
  userId: varchar("user_id").references(() => users.id),
  seatIndex: integer("seat_index").notNull(),
  isCpu: boolean("is_cpu").default(false).notNull(),
  isHost: boolean("is_host").default(false).notNull(),
  playerName: varchar("player_name").notNull(),
  avatar: varchar("avatar"),
  isConnected: boolean("is_connected").default(true),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  hostedGames: many(games),
  gamePlayers: many(gamePlayers),
}));

export const gamesRelations = relations(games, ({ one, many }) => ({
  host: one(users, { fields: [games.hostUserId], references: [users.id] }),
  winner: one(users, { fields: [games.winnerId], references: [users.id] }),
  players: many(gamePlayers),
}));

export const gamePlayersRelations = relations(gamePlayers, ({ one }) => ({
  game: one(games, { fields: [gamePlayers.gameId], references: [games.id] }),
  user: one(users, { fields: [gamePlayers.userId], references: [users.id] }),
}));

export const cardSkins = pgTable("card_skins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  skinType: varchar("skin_type", { enum: ["card_back", "card_type", "card_name"] }).default("card_back").notNull(),
  rarity: varchar("rarity", { enum: ["common", "rare", "epic", "legendary", "ultra"] }).default("common").notNull(),
  price: integer("price").default(250).notNull(),
  cssStyle: jsonb("css_style").$type<Record<string, unknown>>().default({}),
  targetCards: jsonb("target_cards").$type<string[]>().default([]),
  previewImage: varchar("preview_image"),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userSkins = pgTable("user_skins", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  skinId: varchar("skin_id").references(() => cardSkins.id).notNull(),
  isEquipped: boolean("is_equipped").default(false),
  purchasedAt: timestamp("purchased_at").defaultNow(),
});

export const cardSkinsRelations = relations(cardSkins, ({ many }) => ({
  userSkins: many(userSkins),
}));

export const userSkinsRelations = relations(userSkins, ({ one }) => ({
  user: one(users, { fields: [userSkins.userId], references: [users.id] }),
  skin: one(cardSkins, { fields: [userSkins.skinId], references: [cardSkins.id] }),
}));

export const customCards = pgTable("custom_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").references(() => users.id).notNull(),
  name: varchar("name").notNull(),
  description: text("description"),
  cardType: varchar("card_type", { enum: ["attack", "defense", "healing", "steal", "special", "wildcard"] }).notNull(),
  actionCost: integer("action_cost").default(1).notNull(),
  blocklyXml: text("blockly_xml"),
  effectCode: text("effect_code"),
  effectDsl: jsonb("effect_dsl").$type<EffectAction[]>().default([]),
  useAdvancedCode: boolean("use_advanced_code").default(false),
  status: varchar("status", { enum: ["draft", "pending", "approved", "rejected"] }).default("draft").notNull(),
  reviewNotes: text("review_notes"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  previewImage: varchar("preview_image"),
  timesUsed: integer("times_used").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const marketplaceListings = pgTable("marketplace_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cardId: varchar("card_id").references(() => customCards.id).notNull(),
  sellerId: varchar("seller_id").references(() => users.id).notNull(),
  price: integer("price").notNull(),
  isActive: boolean("is_active").default(true),
  salesCount: integer("sales_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userCustomCards = pgTable("user_custom_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  cardId: varchar("card_id").references(() => customCards.id).notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow(),
  purchasePrice: integer("purchase_price"),
});

export const customCardsRelations = relations(customCards, ({ one, many }) => ({
  creator: one(users, { fields: [customCards.creatorId], references: [users.id] }),
  reviewer: one(users, { fields: [customCards.reviewedBy], references: [users.id] }),
  listings: many(marketplaceListings),
  owners: many(userCustomCards),
}));

export const marketplaceListingsRelations = relations(marketplaceListings, ({ one }) => ({
  card: one(customCards, { fields: [marketplaceListings.cardId], references: [customCards.id] }),
  seller: one(users, { fields: [marketplaceListings.sellerId], references: [users.id] }),
}));

export const userCustomCardsRelations = relations(userCustomCards, ({ one }) => ({
  user: one(users, { fields: [userCustomCards.userId], references: [users.id] }),
  card: one(customCards, { fields: [userCustomCards.cardId], references: [customCards.id] }),
}));

export interface EffectAction {
  action: "damage" | "heal" | "steal" | "draw" | "addToPot" | "addToCan" | "takeFromPot" | "takeFromCan" | "discardCards" | "skipTurn" | "extraAction";
  target?: "self" | "opponent" | "all" | "random";
  amount?: number;
  condition?: {
    type: "if_ghost" | "if_beans_below" | "if_beans_above" | "random_chance";
    value?: number;
  };
}

export interface UpgradedEffect {
  damage?: number;
  heal?: number;
  steal?: number;
  draw?: number;
  damageAll?: number;
  burnDamage?: number;
  burnTurns?: number;
  extraActions?: number;
  blockAttack?: boolean;
  deflectAttack?: boolean;
  addToPot?: number;
  takeJackpot?: boolean;
  discardRandom?: number;
  dumpCan?: boolean;
}

export const cardUpgrades = pgTable("card_upgrades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  baseCardName: varchar("base_card_name").notNull(),
  upgradedName: varchar("upgraded_name").notNull(),
  upgradeLevel: integer("upgrade_level").default(1).notNull(),
  description: text("description"),
  price: integer("price").default(500).notNull(),
  effect: jsonb("effect").$type<UpgradedEffect>().notNull(),
  emoji: varchar("emoji"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userCardUpgrades = pgTable("user_card_upgrades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  upgradeId: varchar("upgrade_id").references(() => cardUpgrades.id).notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow(),
});

export const cardUpgradesRelations = relations(cardUpgrades, ({ many }) => ({
  userUpgrades: many(userCardUpgrades),
}));

export const userCardUpgradesRelations = relations(userCardUpgrades, ({ one }) => ({
  user: one(users, { fields: [userCardUpgrades.userId], references: [users.id] }),
  upgrade: one(cardUpgrades, { fields: [userCardUpgrades.upgradeId], references: [cardUpgrades.id] }),
}));

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Game = typeof games.$inferSelect;
export type InsertGame = typeof games.$inferInsert;
export type GamePlayer = typeof gamePlayers.$inferSelect;
export type InsertGamePlayer = typeof gamePlayers.$inferInsert;
export type CardSkin = typeof cardSkins.$inferSelect;
export type InsertCardSkin = typeof cardSkins.$inferInsert;
export type UserSkin = typeof userSkins.$inferSelect;
export type InsertUserSkin = typeof userSkins.$inferInsert;
export type CustomCard = typeof customCards.$inferSelect;
export type InsertCustomCard = typeof customCards.$inferInsert;
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;
export type InsertMarketplaceListing = typeof marketplaceListings.$inferInsert;
export type UserCustomCard = typeof userCustomCards.$inferSelect;
export type InsertUserCustomCard = typeof userCustomCards.$inferInsert;
export type CardUpgrade = typeof cardUpgrades.$inferSelect;
export type InsertCardUpgrade = typeof cardUpgrades.$inferInsert;
export type UserCardUpgrade = typeof userCardUpgrades.$inferSelect;
export type InsertUserCardUpgrade = typeof userCardUpgrades.$inferInsert;
