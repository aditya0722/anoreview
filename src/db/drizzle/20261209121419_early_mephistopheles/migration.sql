CREATE TABLE "feedback" (
	"id" serial PRIMARY KEY,
	"title" varchar NOT NULL,
	"user_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" serial PRIMARY KEY,
	"message" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"feedback_id" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY,
	"name" varchar NOT NULL,
	"email" varchar NOT NULL,
	"password" varchar NOT NULL,
	"verify-code" varchar,
	"verify-code-expiry" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"is-verified" boolean DEFAULT false NOT NULL,
	"is-accepting-messages" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_feedback_id_feedback_id_fkey" FOREIGN KEY ("feedback_id") REFERENCES "feedback"("id");