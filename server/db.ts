import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import {
  type InsertBlogPost,
  type InsertContactInquiry,
  type InsertGalleryItem,
  type InsertProduct,
  type InsertQuoteRequest,
  type InsertTestimonial,
  type InsertUser,
  blogPosts,
  contactInquiries,
  galleryItems,
  productCategories,
  products,
  quoteRequests,
  services,
  siteSettings,
  testimonials,
  users,
  adminAccounts,
} from "../drizzle/schema";

// ─── Database Connection ──────────────────────────────────────────────────────
// Uses neon-http driver: no WebSocket, no persistent pool — ideal for Vercel serverless.
// DATABASE_URL must be set in Vercel environment variables.
export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("[Database] DATABASE_URL environment variable is not set");
    return null;
  }
  try {
    const sqlClient = neon(connectionString);
    return drizzle(sqlClient);
  } catch (error) {
    console.error("[Database] Failed to create Drizzle client:", error);
    return null;
  }
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  const db = getDb();
  if (!db || !user.openId) return;

  const values: any = { openId: user.openId };
  const updateSet: Record<string, any> = {};

  ["name", "email", "loginMethod", "role"].forEach(field => {
    if ((user as any)[field] !== undefined) {
      values[field] = (user as any)[field];
      updateSet[field] = (user as any)[field];
    }
  });

  if (user.lastSignedIn) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }

  await db.insert(users).values(values).onConflictDoUpdate({
    target: users.openId,
    set: updateSet,
  });
}

export async function getUserByOpenId(openId: string) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function getAllUsers() {
  const db = getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

// ─── Product Categories ───────────────────────────────────────────────────────
export async function getCategories() {
  const db = getDb();
  if (!db) return [];
  return db.select().from(productCategories).orderBy(productCategories.sortOrder);
}

export async function getCategoryBySlug(slug: string) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(productCategories).where(eq(productCategories.slug, slug)).limit(1);
  return result[0];
}

export async function upsertCategory(data: any) {
  const db = getDb();
  if (!db) return;
  if (data.id) {
    await db.update(productCategories).set(data).where(eq(productCategories.id, data.id));
  } else {
    await db.insert(productCategories).values(data);
  }
}

export async function deleteCategory(id: number) {
  const db = getDb();
  if (!db) return;
  await db.delete(productCategories).where(eq(productCategories.id, id));
}

// ─── Products ─────────────────────────────────────────────────────────────────
export async function getProducts(opts?: { categoryId?: number; featured?: boolean; search?: string; limit?: number; offset?: number }) {
  const db = getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [eq(products.isActive, true)];
  if (opts?.categoryId) conditions.push(eq(products.categoryId, opts.categoryId));
  if (opts?.featured) conditions.push(eq(products.isFeatured, true));
  if (opts?.search) conditions.push(like(products.name, `%${opts.search}%`));

  const where = and(...conditions);
  const [items, countResult] = await Promise.all([
    db.select().from(products).where(where).orderBy(products.sortOrder).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(products).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getProductBySlug(slug: string) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result[0];
}

export async function getProductById(id: number) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

export async function upsertProduct(data: any) {
  const db = getDb();
  if (!db) return;
  if (data.id) {
    await db.update(products).set(data).where(eq(products.id, data.id));
  } else {
    await db.insert(products).values(data);
  }
}

export async function deleteProduct(id: number) {
  const db = getDb();
  if (!db) return;
  await db.update(products).set({ isActive: false }).where(eq(products.id, id));
}

// ─── Services ─────────────────────────────────────────────────────────────────
export async function getServices(opts?: { featured?: boolean; limit?: number; offset?: number }) {
  const db = getDb();
  if (!db) return [];
  const conditions = [eq(services.isActive, true)];
  if (opts?.featured) conditions.push(eq(services.isFeatured, true));
  const where = and(...conditions);
  return db.select().from(services).where(where).orderBy(services.sortOrder).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0);
}

export async function getServiceBySlug(slug: string) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  return result[0];
}

export async function upsertService(data: any) {
  const db = getDb();
  if (!db) return;
  if (data.id) {
    await db.update(services).set(data).where(eq(services.id, data.id));
  } else {
    await db.insert(services).values(data);
  }
}

export async function deleteService(id: number) {
  const db = getDb();
  if (!db) return;
  await db.update(services).set({ isActive: false }).where(eq(services.id, id));
}

// ─── Blog Posts ───────────────────────────────────────────────────────────────
export async function getBlogPosts(opts?: { category?: string; featured?: boolean; limit?: number; offset?: number; status?: string; search?: string }) {
  const db = getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (opts?.status) conditions.push(eq(blogPosts.status, opts.status as any));
  else conditions.push(eq(blogPosts.status, "published"));
  
  if (opts?.category) conditions.push(eq(blogPosts.category, opts.category));
  if (opts?.featured) conditions.push(eq(blogPosts.isFeatured, true));
  if (opts?.search) conditions.push(or(like(blogPosts.title, `%${opts.search}%`), like(blogPosts.excerpt, `%${opts.search}%`)));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [items, countResult] = await Promise.all([
    db.select().from(blogPosts).where(where).orderBy(desc(blogPosts.publishedAt)).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(blogPosts).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getBlogPostById(id: number) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  return result[0];
}

export async function getBlogPostBySlug(slug: string) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
  return result[0];
}

export async function upsertBlogPost(data: any) {
  const db = getDb();
  if (!db) return;
  if (data.id) {
    await db.update(blogPosts).set(data).where(eq(blogPosts.id, data.id));
  } else {
    await db.insert(blogPosts).values(data);
  }
}

export async function deleteBlogPost(id: number) {
  const db = getDb();
  if (!db) return;
  await db.delete(blogPosts).where(eq(blogPosts.id, id));
}

// ─── Gallery / Projects ───────────────────────────────────────────────────────
export async function getGalleryItems(opts?: { category?: string; featured?: boolean; limit?: number; offset?: number }) {
  const db = getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [eq(galleryItems.isActive, true)];
  if (opts?.category) conditions.push(eq(galleryItems.category, opts.category));
  if (opts?.featured) conditions.push(eq(galleryItems.isFeatured, true));

  const where = and(...conditions);
  const [items, countResult] = await Promise.all([
    db.select().from(galleryItems).where(where).orderBy(galleryItems.sortOrder).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(galleryItems).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function upsertGalleryItem(data: any) {
  const db = getDb();
  if (!db) return;
  if (data.id) {
    await db.update(galleryItems).set(data).where(eq(galleryItems.id, data.id));
  } else {
    await db.insert(galleryItems).values(data);
  }
}

export async function deleteGalleryItem(id: number) {
  const db = getDb();
  if (!db) return;
  await db.update(galleryItems).set({ isActive: false }).where(eq(galleryItems.id, id));
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
export async function getTestimonials(opts?: { featured?: boolean; limit?: number }) {
  const db = getDb();
  if (!db) return [];

  const conditions = [eq(testimonials.isApproved, true)];
  if (opts?.featured) conditions.push(eq(testimonials.isFeatured, true));

  const where = and(...conditions);
  return db.select().from(testimonials).where(where).orderBy(desc(testimonials.createdAt)).limit(opts?.limit ?? 50);
}

export async function upsertTestimonial(data: any) {
  const db = getDb();
  if (!db) return;
  if (data.id) {
    await db.update(testimonials).set(data).where(eq(testimonials.id, data.id));
  } else {
    await db.insert(testimonials).values(data);
  }
}

export async function deleteTestimonial(id: number) {
  const db = getDb();
  if (!db) return;
  await db.delete(testimonials).where(eq(testimonials.id, id));
}

// ─── Quote Requests ───────────────────────────────────────────────────────────
export async function getQuoteRequests(opts?: { status?: string; limit?: number; offset?: number }) {
  const db = getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (opts?.status) conditions.push(eq(quoteRequests.status, opts.status as any));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [items, countResult] = await Promise.all([
    db.select().from(quoteRequests).where(where).orderBy(desc(quoteRequests.createdAt)).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(quoteRequests).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getQuoteRequestById(id: number) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(quoteRequests).where(eq(quoteRequests.id, id)).limit(1);
  return result[0];
}

export async function insertQuoteRequest(data: any) {
  const db = getDb();
  if (!db) return;
  await db.insert(quoteRequests).values(data);
}

export async function updateQuoteRequest(id: number, data: any) {
  const db = getDb();
  if (!db) return;
  await db.update(quoteRequests).set(data).where(eq(quoteRequests.id, id));
}

// ─── Contact Inquiries ────────────────────────────────────────────────────────
export async function getContactInquiries(opts?: { status?: string; limit?: number; offset?: number }) {
  const db = getDb();
  if (!db) return { items: [], total: 0 };

  const conditions = [];
  if (opts?.status) conditions.push(eq(contactInquiries.status, opts.status as any));

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [items, countResult] = await Promise.all([
    db.select().from(contactInquiries).where(where).orderBy(desc(contactInquiries.createdAt)).limit(opts?.limit ?? 50).offset(opts?.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(where),
  ]);

  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getContactInquiryById(id: number) {
  const db = getDb();
  if (!db) return undefined;
  const result = await db.select().from(contactInquiries).where(eq(contactInquiries.id, id)).limit(1);
  return result[0];
}

export async function insertContactInquiry(data: any) {
  const db = getDb();
  if (!db) return;
  await db.insert(contactInquiries).values(data);
}

export async function updateContactInquiry(id: number, data: any) {
  const db = getDb();
  if (!db) return;
  await db.update(contactInquiries).set(data).where(eq(contactInquiries.id, id));
}

// ─── Site Settings ────────────────────────────────────────────────────────────
export async function getSiteSettings() {
  const db = getDb();
  if (!db) return [];
  return db.select().from(siteSettings).orderBy(siteSettings.group, siteSettings.key);
}

export async function upsertSiteSetting(key: string, value: string) {
  const db = getDb();
  if (!db) return;
  await db.update(siteSettings).set({ value }).where(eq(siteSettings.key, key));
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export async function getDashboardStats() {
  const db = getDb();
  if (!db) return { products: 0, quotes: 0, inquiries: 0, newQuotes: 0, newInquiries: 0, blogPosts: 0 };

  const [
    [productCount],
    [quoteCount],
    [inquiryCount],
    [newQuoteCount],
    [newInquiryCount],
    [blogCount],
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(products).where(eq(products.isActive, true)),
    db.select({ count: sql<number>`count(*)` }).from(quoteRequests),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries),
    db.select({ count: sql<number>`count(*)` }).from(quoteRequests).where(eq(quoteRequests.status, "new")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.status, "new")),
    db.select({ count: sql<number>`count(*)` }).from(blogPosts).where(eq(blogPosts.status, "published")),
  ]);

  return {
    products: Number(productCount?.count ?? 0),
    quotes: Number(quoteCount?.count ?? 0),
    inquiries: Number(inquiryCount?.count ?? 0),
    newQuotes: Number(newQuoteCount?.count ?? 0),
    newInquiries: Number(newInquiryCount?.count ?? 0),
    blogPosts: Number(blogCount?.count ?? 0),
  };
}
