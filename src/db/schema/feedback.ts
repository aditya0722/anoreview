import { pgTable,varchar,timestamp,serial,text,integer,boolean  } from "drizzle-orm/pg-core"
import { users } from "./user";

export const feedback = pgTable('feedback', {
  id: serial().primaryKey(),
  title : varchar().notNull(),
  userId: integer("user_id").notNull().references(() => users.id),
});