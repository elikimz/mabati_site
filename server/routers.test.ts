import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module to avoid real DB calls in tests
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  getCategories: vi.fn().mockResolvedValue([]),
  upsertCategory: vi.fn().mockResolvedValue({ id: 1, name: "Test" }),
  deleteCategory: vi.fn().mockResolvedValue({ success: true }),
  getProducts: vi.fn().mockResolvedValue({ items: [], total: 0 }),
  getProductBySlug: vi.fn().mockResolvedValue(null),
  getProductById: vi.fn().mockResolvedValue(null),
  upsertProduct: vi.fn().mockResolvedValue({ id: 1 }),
  deleteProduct: vi.fn().mockResolvedValue({ success: true }),
  getBlogPosts: vi.fn().mockResolvedValue({ items: [], total: 0 }),
  getBlogPostBySlug: vi.fn().mockResolvedValue(null),
  getBlogPostById: vi.fn().mockResolvedValue(null),
  upsertBlogPost: vi.fn().mockResolvedValue({ id: 1 }),
  deleteBlogPost: vi.fn().mockResolvedValue({ success: true }),
  getGalleryItems: vi.fn().mockResolvedValue({ items: [], total: 0 }),
  upsertGalleryItem: vi.fn().mockResolvedValue({ id: 1 }),
  deleteGalleryItem: vi.fn().mockResolvedValue({ success: true }),
  getTestimonials: vi.fn().mockResolvedValue([]),
  upsertTestimonial: vi.fn().mockResolvedValue({ id: 1 }),
  deleteTestimonial: vi.fn().mockResolvedValue({ success: true }),
  getServices: vi.fn().mockResolvedValue([]),
  upsertService: vi.fn().mockResolvedValue({ id: 1 }),
  deleteService: vi.fn().mockResolvedValue({ success: true }),
  getSiteSettings: vi.fn().mockResolvedValue([]),
  upsertSiteSetting: vi.fn().mockResolvedValue({ success: true }),
  getQuoteRequests: vi.fn().mockResolvedValue({ items: [], total: 0 }),
  getQuoteById: vi.fn().mockResolvedValue(null),
  updateQuoteStatus: vi.fn().mockResolvedValue({ success: true }),
  getContactInquiries: vi.fn().mockResolvedValue({ items: [], total: 0 }),
  getInquiryById: vi.fn().mockResolvedValue(null),
  insertContactInquiry: vi.fn().mockResolvedValue({ id: 1 }),
  insertQuoteRequest: vi.fn().mockResolvedValue({ id: 1 }),
  updateInquiryStatus: vi.fn().mockResolvedValue({ success: true }),
  getDashboardStats: vi.fn().mockResolvedValue({ products: 0, quotes: 0, inquiries: 0, newQuotes: 0, newInquiries: 0, blogPosts: 0 }),
  getAllUsers: vi.fn().mockResolvedValue([]),
}));

function createPublicCtx(): TrpcContext {
  return {
    user: undefined,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminCtx(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@test.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

// ─── Auth ────────────────────────────────────────────────────────────────────
describe("auth router", () => {
  it("me returns undefined for unauthenticated user", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.auth.me();
    expect(result).toBeUndefined();
  });

  it("me returns user for authenticated user", async () => {
    const ctx = createAdminCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toMatchObject({ role: "admin", email: "admin@test.com" });
  });

  it("logout clears session cookie and returns success", async () => {
    const ctx = createPublicCtx();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
  });
});

// ─── Products ────────────────────────────────────────────────────────────────
describe("products router", () => {
  it("list returns empty array when no products", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.products.list({});
    expect(result).toMatchObject({ items: [], total: 0 });
  });

  it("bySlug throws NOT_FOUND for non-existent slug", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.products.bySlug({ slug: "non-existent" })).rejects.toThrow();
  });
});

// ─── Categories ──────────────────────────────────────────────────────────────
describe("categories router", () => {
  it("list returns empty array when no categories", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.categories.list();
    expect(result).toEqual([]);
  });

  it("upsert requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.categories.upsert({ name: "Test" })).rejects.toThrow();
  });
});

// ─── Blog ────────────────────────────────────────────────────────────────────
describe("blog router", () => {
  it("list returns empty array when no posts", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.blog.list({});
    expect(result).toMatchObject({ items: [], total: 0 });
  });

  it("bySlug throws NOT_FOUND for non-existent slug", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.blog.bySlug({ slug: "non-existent" })).rejects.toThrow();
  });
});

// ─── Gallery ─────────────────────────────────────────────────────────────────
describe("gallery router", () => {
  it("list returns empty array when no gallery items", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.gallery.list({});
    expect(result).toMatchObject({ items: [], total: 0 });
  });
});

// ─── Services ────────────────────────────────────────────────────────────────
describe("services router", () => {
  it("list returns empty array when no services", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.services.list();
    expect(result).toEqual([]);
  });

  it("upsert requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.services.upsert({ title: "Test", description: "desc" })).rejects.toThrow();
  });
});

// ─── Testimonials ────────────────────────────────────────────────────────────
describe("testimonials router", () => {
  it("list returns empty array when no testimonials", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.testimonials.list({});
    expect(result).toEqual([]);
  });
});

// ─── Settings ────────────────────────────────────────────────────────────────
describe("settings router", () => {
  it("list returns empty array when no settings", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.settings.list();
    expect(result).toEqual([]);
  });

  it("bulkUpdate requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.settings.bulkUpdate([{ key: "site_name", value: "Test" }])).rejects.toThrow();
  });

  it("bulkUpdate succeeds for admin", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.settings.bulkUpdate([{ key: "site_name", value: "SteelCrest" }]);
    expect(result).toMatchObject({ success: true });
  });
});

// ─── Quotes ──────────────────────────────────────────────────────────────────
describe("quotes router", () => {
  it("submit creates a quote request", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.quotes.submit({
      customerName: "John Doe",
      customerPhone: "+254700000000",
      projectDetails: "Need 50 sheets of box profile",
    });
    expect(result).toMatchObject({ success: true });
  });

  it("list requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.quotes.list({})).rejects.toThrow();
  });

  it("list returns empty array for admin", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.quotes.list({});
    expect(result).toMatchObject({ items: [], total: 0 });
  });
});

// ─── Inquiries ───────────────────────────────────────────────────────────────
describe("inquiries router", () => {
  it("submit creates a contact inquiry", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.inquiries.submit({
      name: "Jane Doe",
      message: "I have a question about your products, please help me choose.",
    });
    expect(result).toMatchObject({ success: true });
  });

  it("list requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.inquiries.list({})).rejects.toThrow();
  });

  it("list returns empty array for admin", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.inquiries.list({});
    expect(result).toMatchObject({ items: [], total: 0 });
  });
});

// ─── Dashboard ───────────────────────────────────────────────────────────────
describe("dashboard router (admin only)", () => {
  it("stats requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.dashboard.stats()).rejects.toThrow();
  });

  it("stats returns counts for admin", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.dashboard.stats();
    expect(result).toMatchObject({ products: 0, quotes: 0, inquiries: 0 });
  });
});

// ─── Users ───────────────────────────────────────────────────────────────────
describe("users router (admin only)", () => {
  it("list requires admin role", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    await expect(caller.users.list()).rejects.toThrow();
  });

  it("list returns empty array for admin", async () => {
    const caller = appRouter.createCaller(createAdminCtx());
    const result = await caller.users.list();
    expect(result).toEqual([]);
  });
});

// ─── Search ──────────────────────────────────────────────────────────────────
describe("search router", () => {
  it("all returns empty results for unknown query", async () => {
    const caller = appRouter.createCaller(createPublicCtx());
    const result = await caller.search.all({ q: "zzzznonexistent" });
    expect(result).toMatchObject({ products: [], posts: [] });
  });
});
