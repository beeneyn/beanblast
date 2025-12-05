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

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Game = typeof games.$inferSelect;
export type InsertGame = typeof games.$inferInsert;
export type GamePlayer = typeof gamePlayers.$inferSelect;
export type InsertGamePlayer = typeof gamePlayers.$inferInsert;
