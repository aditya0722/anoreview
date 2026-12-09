import { pgTable,varchar,timestamp,serial,text,integer  } from "drizzle-orm/pg-core"
import { users } from "./user";
import {feedback} from "./feedback";

export const messages = pgTable('messages', {
  id: serial().primaryKey(),
  message: text().notNull(),
  created_at: timestamp().defaultNow().notNull(),
  feedbackId: integer("feedback_id").notNull().references(() => feedback.id),
});