import { pgTable, integer,varchar,timestamp,serial, boolean } from "drizzle-orm/pg-core"

export const users= pgTable('users', {
  id: serial().primaryKey(),
  name: varchar().notNull(),
  email: varchar().notNull(),
  password: varchar().notNull(),
  verifyCode: varchar("verify-code"),
  verifyCodeExpiry: timestamp("verify-code-expiry"),
  created_at: timestamp().defaultNow().notNull(),
  isVerified: boolean("is-verified").default(false).notNull(),
  isAcceptingMessages: boolean("is-accepting-messages").default(true).notNull(),
});

