-- Add admin_accounts table (PostgreSQL)
CREATE TABLE IF NOT EXISTS "admin_accounts" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"email" varchar(320) NOT NULL,
	"passwordHash" varchar(255) NOT NULL,
	"name" varchar(200),
	"isActive" boolean NOT NULL DEFAULT true,
	"lastLogin" timestamp,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "admin_accounts_email_unique" UNIQUE("email")
);
