-- PostgreSQL DDL (migrated from MySQL to Neon PostgreSQL)

DO $$ BEGIN
 CREATE TYPE "role" AS ENUM('user', 'admin');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "blog_status" AS ENUM('draft', 'published');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "preferred_contact" AS ENUM('phone', 'email', 'whatsapp');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "quote_status" AS ENUM('new', 'reviewing', 'quoted', 'accepted', 'rejected', 'completed');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "inquiry_status" AS ENUM('new', 'read', 'replied', 'archived');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"loginMethod" varchar(64),
	"role" "role" NOT NULL DEFAULT 'user',
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	"lastSignedIn" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "users_openId_unique" UNIQUE("openId")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "product_categories" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"name" varchar(120) NOT NULL,
	"slug" varchar(120) NOT NULL,
	"description" text,
	"imageUrl" text,
	"sortOrder" integer DEFAULT 0,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "product_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "products" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"categoryId" integer NOT NULL,
	"name" varchar(200) NOT NULL,
	"slug" varchar(200) NOT NULL,
	"shortDescription" text,
	"description" text,
	"specs" json,
	"availableColors" json,
	"availableGauges" json,
	"availableSizes" json,
	"pricePerSheet" double precision,
	"pricePerMetre" double precision,
	"currency" varchar(10) DEFAULT 'KES',
	"coverImage" text,
	"images" json,
	"features" json,
	"benefits" json,
	"isFeatured" boolean DEFAULT false,
	"isActive" boolean DEFAULT true,
	"inStock" boolean DEFAULT true,
	"metaTitle" varchar(200),
	"metaDescription" text,
	"sortOrder" integer DEFAULT 0,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "products_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "services" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"name" varchar(150) NOT NULL,
	"slug" varchar(150) NOT NULL,
	"shortDescription" text,
	"description" text,
	"icon" varchar(60),
	"imageUrl" text,
	"features" json,
	"isFeatured" boolean DEFAULT false,
	"isActive" boolean DEFAULT true,
	"sortOrder" integer DEFAULT 0,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "blog_posts" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"title" varchar(300) NOT NULL,
	"slug" varchar(300) NOT NULL,
	"excerpt" text,
	"content" text,
	"coverImage" text,
	"authorName" varchar(120) DEFAULT 'SteelCrest Team',
	"authorAvatar" text,
	"category" varchar(80),
	"tags" json,
	"status" "blog_status" NOT NULL DEFAULT 'draft',
	"isFeatured" boolean DEFAULT false,
	"metaTitle" varchar(200),
	"metaDescription" text,
	"publishedAt" timestamp,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "blog_posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "gallery_items" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"title" varchar(200) NOT NULL,
	"description" text,
	"imageUrl" text NOT NULL,
	"thumbnailUrl" text,
	"category" varchar(80),
	"location" varchar(150),
	"completedAt" varchar(50),
	"isFeatured" boolean DEFAULT false,
	"isActive" boolean DEFAULT true,
	"sortOrder" integer DEFAULT 0,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "testimonials" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"customerName" varchar(150) NOT NULL,
	"customerTitle" varchar(150),
	"customerAvatar" text,
	"location" varchar(150),
	"content" text NOT NULL,
	"rating" integer DEFAULT 5,
	"isApproved" boolean DEFAULT false,
	"isFeatured" boolean DEFAULT false,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "quote_requests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"refNumber" varchar(30) NOT NULL,
	"customerName" varchar(150) NOT NULL,
	"customerEmail" varchar(320),
	"customerPhone" varchar(30) NOT NULL,
	"location" varchar(200),
	"productId" integer,
	"productName" varchar(200),
	"quantity" varchar(100),
	"projectDetails" text,
	"preferredContact" "preferred_contact" DEFAULT 'phone',
	"attachmentUrl" text,
	"status" "quote_status" NOT NULL DEFAULT 'new',
	"adminNotes" text,
	"quotedAmount" double precision,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "quote_requests_refNumber_unique" UNIQUE("refNumber")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "contact_inquiries" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"name" varchar(150) NOT NULL,
	"email" varchar(320),
	"phone" varchar(30),
	"subject" varchar(200),
	"message" text NOT NULL,
	"status" "inquiry_status" NOT NULL DEFAULT 'new',
	"adminReply" text,
	"createdAt" timestamp NOT NULL DEFAULT now(),
	"updatedAt" timestamp NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "site_settings" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
	"key" varchar(100) NOT NULL,
	"value" text,
	"label" varchar(200),
	"group" varchar(80),
	"updatedAt" timestamp NOT NULL DEFAULT now(),
	CONSTRAINT "site_settings_key_unique" UNIQUE("key")
);
