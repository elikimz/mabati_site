import {
  boolean,
  doublePrecision,
  integer,
  json,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

// ─── Enums ────────────────────────────────────────────────────────────────────
export const roleEnum = pgEnum("role", ["user", "admin"]);
export const blogStatusEnum = pgEnum("blog_status", ["draft", "published"]);
export const preferredContactEnum = pgEnum("preferred_contact", ["phone", "email", "whatsapp"]);
export const quoteStatusEnum = pgEnum("quote_status", ["new", "reviewing", "quoted", "accepted", "rejected", "completed"]);
export const inquiryStatusEnum = pgEnum("inquiry_status", ["new", "read", "replied", "archived"]);

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum("role").notNull().default("user"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Product Categories ───────────────────────────────────────────────────────
export const productCategories = pgTable("product_categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  sortOrder: integer("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type ProductCategory = typeof productCategories.$inferSelect;

// ─── Products ─────────────────────────────────────────────────────────────────
export const products = pgTable("products", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  categoryId: integer("categoryId").notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  shortDescription: text("shortDescription"),
  description: text("description"),
  // Specs stored as JSON: { gauge, thickness, width, length, material, warranty, coatWeight }
  specs: json("specs"),
  // Available options stored as JSON arrays
  availableColors: json("availableColors"), // string[]
  availableGauges: json("availableGauges"), // string[]
  availableSizes: json("availableSizes"),   // string[]
  pricePerSheet: doublePrecision("pricePerSheet"),
  pricePerMetre: doublePrecision("pricePerMetre"),
  currency: varchar("currency", { length: 10 }).default("KES"),
  coverImage: text("coverImage"),
  images: json("images"), // string[]
  features: json("features"), // string[]
  benefits: json("benefits"), // string[]
  isFeatured: boolean("isFeatured").default(false),
  isActive: boolean("isActive").default(true),
  inStock: boolean("inStock").default(true),
  metaTitle: varchar("metaTitle", { length: 200 }),
  metaDescription: text("metaDescription"),
  sortOrder: integer("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// ─── Services ─────────────────────────────────────────────────────────────────
export const services = pgTable("services", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 150 }).notNull(),
  slug: varchar("slug", { length: 150 }).notNull().unique(),
  shortDescription: text("shortDescription"),
  description: text("description"),
  icon: varchar("icon", { length: 60 }),
  imageUrl: text("imageUrl"),
  features: json("features"), // string[]
  isFeatured: boolean("isFeatured").default(false),
  isActive: boolean("isActive").default(true),
  sortOrder: integer("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Service = typeof services.$inferSelect;

// ─── Blog Posts ───────────────────────────────────────────────────────────────
export const blogPosts = pgTable("blog_posts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: varchar("title", { length: 300 }).notNull(),
  slug: varchar("slug", { length: 300 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content"),
  coverImage: text("coverImage"),
  authorName: varchar("authorName", { length: 120 }).default("SteelCrest Team"),
  authorAvatar: text("authorAvatar"),
  category: varchar("category", { length: 80 }),
  tags: json("tags"), // string[]
  status: blogStatusEnum("status").notNull().default("draft"),
  isFeatured: boolean("isFeatured").default(false),
  metaTitle: varchar("metaTitle", { length: 200 }),
  metaDescription: text("metaDescription"),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// ─── Gallery / Projects ───────────────────────────────────────────────────────
export const galleryItems = pgTable("gallery_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl").notNull(),
  thumbnailUrl: text("thumbnailUrl"),
  category: varchar("category", { length: 80 }),
  location: varchar("location", { length: 150 }),
  completedAt: varchar("completedAt", { length: 50 }),
  isFeatured: boolean("isFeatured").default(false),
  isActive: boolean("isActive").default(true),
  sortOrder: integer("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type GalleryItem = typeof galleryItems.$inferSelect;
export type InsertGalleryItem = typeof galleryItems.$inferInsert;

// ─── Testimonials ─────────────────────────────────────────────────────────────
export const testimonials = pgTable("testimonials", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  customerName: varchar("customerName", { length: 150 }).notNull(),
  customerTitle: varchar("customerTitle", { length: 150 }),
  customerAvatar: text("customerAvatar"),
  location: varchar("location", { length: 150 }),
  content: text("content").notNull(),
  rating: integer("rating").default(5),
  isApproved: boolean("isApproved").default(false),
  isFeatured: boolean("isFeatured").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Testimonial = typeof testimonials.$inferSelect;
export type InsertTestimonial = typeof testimonials.$inferInsert;

// ─── Quote Requests ───────────────────────────────────────────────────────────
export const quoteRequests = pgTable("quote_requests", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  refNumber: varchar("refNumber", { length: 30 }).notNull().unique(),
  // Customer info
  customerName: varchar("customerName", { length: 150 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }),
  customerPhone: varchar("customerPhone", { length: 30 }).notNull(),
  location: varchar("location", { length: 200 }),
  // Project info
  productId: integer("productId"),
  productName: varchar("productName", { length: 200 }),
  quantity: varchar("quantity", { length: 100 }),
  projectDetails: text("projectDetails"),
  preferredContact: preferredContactEnum("preferredContact").default("phone"),
  attachmentUrl: text("attachmentUrl"),
  // Admin fields
  status: quoteStatusEnum("status").notNull().default("new"),
  adminNotes: text("adminNotes"),
  quotedAmount: doublePrecision("quotedAmount"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type QuoteRequest = typeof quoteRequests.$inferSelect;
export type InsertQuoteRequest = typeof quoteRequests.$inferInsert;

// ─── Contact Inquiries ────────────────────────────────────────────────────────
export const contactInquiries = pgTable("contact_inquiries", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 150 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 30 }),
  subject: varchar("subject", { length: 200 }),
  message: text("message").notNull(),
  status: inquiryStatusEnum("status").notNull().default("new"),
  adminReply: text("adminReply"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type ContactInquiry = typeof contactInquiries.$inferSelect;
export type InsertContactInquiry = typeof contactInquiries.$inferInsert;

// ─── Site Settings ────────────────────────────────────────────────────────────
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value"),
  label: varchar("label", { length: 200 }),
  group: varchar("group", { length: 80 }),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;

// ─── Admin Authentication ─────────────────────────────────────────────────────
export const adminAccounts = pgTable("admin_accounts", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  name: varchar("name", { length: 200 }),
  isActive: boolean("isActive").default(true).notNull(),
  lastLogin: timestamp("lastLogin"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type AdminAccount = typeof adminAccounts.$inferSelect;
export type InsertAdminAccount = typeof adminAccounts.$inferInsert;
