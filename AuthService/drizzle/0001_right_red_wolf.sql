CREATE TABLE "token_blacklist" (
	"token_id" uuid PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "blacklist_expiry_idx" ON "token_blacklist" USING btree ("expires_at");