import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import {
  deleteCategory,
  deleteBlogPost,
  deleteGalleryItem,
  deleteProduct,
  deleteService,
  deleteTestimonial,
  getAllUsers,
  getBlogPostById,
  getBlogPostBySlug,
  getBlogPosts,
  getCategories,
  getCategoryBySlug,
  getContactInquiries,
  getContactInquiryById,
  getDashboardStats,
  getGalleryItems,
  getProductById,
  getProductBySlug,
  getProducts,
  getQuoteRequestById,
  getQuoteRequests,
  getServiceBySlug,
  getServices,
  getSiteSettings,
  getTestimonials,
  insertContactInquiry,
  insertQuoteRequest,
  updateContactInquiry,
  updateQuoteRequest,
  upsertBlogPost,
  upsertCategory,
  upsertGalleryItem,
  upsertProduct,
  upsertService,
  upsertSiteSetting,
  upsertTestimonial,
} from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminByEmail,
  verifyPassword,
  isLegacyHash,
  hashPassword,
  updateAdminPasswordHash,
  updateAdminLastLogin,
  createAdmin,
  getAllAdmins,
  deactivateAdmin,
} from "./adminAuth";

// Admin guard middleware — requires a valid admin_session cookie
// (issued by adminAuth.login), verified and attached to ctx.admin
// in createContext. This is intentionally independent of the OAuth
// ctx.user, since the admin panel uses its own email/password login.
const adminProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.admin) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Admin login required" });
  }
  return next({ ctx: { ...ctx, admin: ctx.admin } });
});

export const appRouter = router({
  system: systemRouter,

  // ─── Auth ─────────────────────────────────────────────────────────────────
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Categories ───────────────────────────────────────────────────────────
  categories: router({
    list: publicProcedure.query(() => getCategories()),
    bySlug: publicProcedure.input(z.object({ slug: z.string() })).query(({ input }) => getCategoryBySlug(input.slug)),
    upsert: adminProcedure.input(z.object({
      id: z.number().optional(),
      name: z.string().min(1),
      slug: z.string().min(1),
      description: z.string().optional(),
      sortOrder: z.number().optional(),
    })).mutation(({ input }) => upsertCategory(input)),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteCategory(input.id)),
  }),

  // ─── Products ─────────────────────────────────────────────────────────────
  products: router({
    list: publicProcedure.input(z.object({
      categoryId: z.number().optional(),
      featured: z.boolean().optional(),
      search: z.string().optional(),
      limit: z.number().min(1).max(100).optional(),
      offset: z.number().min(0).optional(),
    }).optional()).query(({ input }) => getProducts(input ?? {})),

    bySlug: publicProcedure.input(z.object({ slug: z.string() })).query(async ({ input }) => {
      const product = await getProductBySlug(input.slug);
      if (!product) throw new TRPCError({ code: "NOT_FOUND" });
      return product;
    }),

    byId: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const product = await getProductById(input.id);
      if (!product) throw new TRPCError({ code: "NOT_FOUND" });
      return product;
    }),

    upsert: adminProcedure.input(z.object({
      id: z.number().optional(),
      categoryId: z.number(),
      name: z.string().min(1),
      slug: z.string().min(1),
      shortDescription: z.string().optional(),
      description: z.string().optional(),
      specs: z.any().optional(),
      availableColors: z.array(z.string()).optional(),
      availableGauges: z.array(z.string()).optional(),
      availableSizes: z.array(z.string()).optional(),
      pricePerSheet: z.number().optional(),
      pricePerMetre: z.number().optional(),
      coverImage: z.string().optional(),
      images: z.array(z.string()).optional(),
      features: z.array(z.string()).optional(),
      benefits: z.array(z.string()).optional(),
      isFeatured: z.boolean().optional(),
      isActive: z.boolean().optional(),
      inStock: z.boolean().optional(),
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
    })).mutation(({ input }) => upsertProduct(input as Parameters<typeof upsertProduct>[0])),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteProduct(input.id)),
  }),

  // ─── Services ─────────────────────────────────────────────────────────────
  services: router({
    list: publicProcedure.input(z.object({ featured: z.boolean().optional() }).optional()).query(({ input }) => getServices({ featured: input?.featured })),
    bySlug: publicProcedure.input(z.object({ slug: z.string() })).query(({ input }) => getServiceBySlug(input.slug)),
    upsert: adminProcedure.input(z.object({
      id: z.number().optional(),
      name: z.string().min(1),
      slug: z.string().min(1),
      shortDescription: z.string().optional(),
      description: z.string().optional(),
      icon: z.string().optional(),
      features: z.array(z.string()).optional(),
      isFeatured: z.boolean().optional(),
      isActive: z.boolean().optional(),
      sortOrder: z.number().optional(),
    })).mutation(({ input }) => upsertService(input)),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteService(input.id)),
  }),

  // ─── Blog ─────────────────────────────────────────────────────────────────
  blog: router({
    list: publicProcedure.input(z.object({
      status: z.enum(["draft", "published"]).optional(),
      featured: z.boolean().optional(),
      category: z.string().optional(),
      search: z.string().optional(),
      limit: z.number().min(1).max(50).optional(),
      offset: z.number().min(0).optional(),
    }).optional()).query(({ input, ctx }) => {
      // Non-admins can only see published posts
      const status = ctx.user?.role === "admin" ? input?.status : "published";
      return getBlogPosts({ ...input, status });
    }),

    bySlug: publicProcedure.input(z.object({ slug: z.string() })).query(async ({ input }) => {
      const post = await getBlogPostBySlug(input.slug);
      if (!post) throw new TRPCError({ code: "NOT_FOUND" });
      return post;
    }),

    byId: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const post = await getBlogPostById(input.id);
      if (!post) throw new TRPCError({ code: "NOT_FOUND" });
      return post;
    }),

    upsert: adminProcedure.input(z.object({
      id: z.number().optional(),
      title: z.string().min(1),
      slug: z.string().min(1),
      excerpt: z.string().optional(),
      content: z.string().optional(),
      coverImage: z.string().optional(),
      authorName: z.string().optional(),
      category: z.string().optional(),
      tags: z.array(z.string()).optional(),
      status: z.enum(["draft", "published"]).optional(),
      isFeatured: z.boolean().optional(),
      metaTitle: z.string().optional(),
      metaDescription: z.string().optional(),
      publishedAt: z.date().optional(),
    })).mutation(({ input }) => upsertBlogPost(input as Parameters<typeof upsertBlogPost>[0])),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteBlogPost(input.id)),
  }),

  // ─── Gallery ──────────────────────────────────────────────────────────────
  gallery: router({
    list: publicProcedure.input(z.object({
      category: z.string().optional(),
      featured: z.boolean().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    }).optional()).query(({ input }) => getGalleryItems(input ?? {})),

    upsert: adminProcedure.input(z.object({
      id: z.number().optional(),
      title: z.string().min(1),
      description: z.string().optional(),
      imageUrl: z.string().min(1),
      thumbnailUrl: z.string().optional(),
      category: z.string().optional(),
      location: z.string().optional(),
      completedAt: z.string().optional(),
      isFeatured: z.boolean().optional(),
      isActive: z.boolean().optional(),
      sortOrder: z.number().optional(),
    })).mutation(({ input }) => upsertGalleryItem(input as Parameters<typeof upsertGalleryItem>[0])),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteGalleryItem(input.id)),
  }),

  // ─── Testimonials ─────────────────────────────────────────────────────────
  testimonials: router({
    list: publicProcedure.input(z.object({ featured: z.boolean().optional() }).optional()).query(({ input }) =>
      getTestimonials({ featured: input?.featured })
    ),
    adminList: adminProcedure.query(() => getTestimonials()),
    upsert: adminProcedure.input(z.object({
      id: z.number().optional(),
      customerName: z.string().min(1),
      customerTitle: z.string().optional(),
      location: z.string().optional(),
      content: z.string().min(1),
      rating: z.number().min(1).max(5).optional(),
      isApproved: z.boolean().optional(),
      isFeatured: z.boolean().optional(),
    })).mutation(({ input }) => upsertTestimonial(input as Parameters<typeof upsertTestimonial>[0])),
    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(({ input }) => deleteTestimonial(input.id)),
  }),

  // ─── Quote Requests ───────────────────────────────────────────────────────
  quotes: router({
    submit: publicProcedure.input(z.object({
      customerName: z.string().min(1, "Name is required"),
      customerEmail: z.string().email().optional().or(z.literal("")),
      customerPhone: z.string().min(7, "Phone is required"),
      location: z.string().optional(),
      productId: z.number().optional(),
      productName: z.string().optional(),
      quantity: z.string().optional(),
      projectDetails: z.string().optional(),
      preferredContact: z.enum(["phone", "email", "whatsapp"]).optional(),
      attachmentUrl: z.string().optional(),
    })).mutation(async ({ input }) => {
      const refNumber = `QR-${Date.now().toString(36).toUpperCase()}-${nanoid(4).toUpperCase()}`;
      await insertQuoteRequest({ ...input, refNumber, customerEmail: input.customerEmail || undefined });
      return { success: true, refNumber };
    }),

    list: adminProcedure.input(z.object({
      status: z.string().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    }).optional()).query(({ input }) => getQuoteRequests(input ?? {})),

    byId: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const quote = await getQuoteRequestById(input.id);
      if (!quote) throw new TRPCError({ code: "NOT_FOUND" });
      return quote;
    }),

    updateStatus: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["new", "reviewing", "quoted", "accepted", "rejected", "completed"]),
      adminNotes: z.string().optional(),
      quotedAmount: z.number().optional(),
    })).mutation(({ input }) => updateQuoteRequest(input.id, { status: input.status, adminNotes: input.adminNotes, quotedAmount: input.quotedAmount })),
  }),

  // ─── Contact Inquiries ────────────────────────────────────────────────────
  inquiries: router({
    submit: publicProcedure.input(z.object({
      name: z.string().min(1, "Name is required"),
      email: z.string().email().optional().or(z.literal("")),
      phone: z.string().optional(),
      subject: z.string().optional(),
      message: z.string().min(10, "Message must be at least 10 characters"),
    })).mutation(async ({ input }) => {
      await insertContactInquiry({ ...input, email: input.email || undefined });
      return { success: true };
    }),

    list: adminProcedure.input(z.object({
      status: z.string().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    }).optional()).query(({ input }) => getContactInquiries(input ?? {})),

    byId: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const inquiry = await getContactInquiryById(input.id);
      if (!inquiry) throw new TRPCError({ code: "NOT_FOUND" });
      return inquiry;
    }),

    updateStatus: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["new", "read", "replied", "archived"]),
      adminReply: z.string().optional(),
    })).mutation(({ input }) => updateContactInquiry(input.id, { status: input.status, adminReply: input.adminReply })),
  }),

  // ─── Settings ─────────────────────────────────────────────────────────────
  settings: router({
    list: publicProcedure.query(() => getSiteSettings()),
    update: adminProcedure.input(z.object({
      key: z.string(),
      value: z.string(),
    })).mutation(({ input }) => upsertSiteSetting(input.key, input.value)),
    bulkUpdate: adminProcedure.input(z.array(z.object({ key: z.string(), value: z.string() }))).mutation(async ({ input }) => {
      await Promise.all(input.map(({ key, value }) => upsertSiteSetting(key, value)));
      return { success: true };
    }),
  }),

  // ─── Dashboard ────────────────────────────────────────────────────────────
  dashboard: router({
    stats: adminProcedure.query(() => getDashboardStats()),
    recentQuotes: adminProcedure.query(() => getQuoteRequests({ limit: 5 })),
    recentInquiries: adminProcedure.query(() => getContactInquiries({ limit: 5 })),
  }),

  // ─── Users (admin) ────────────────────────────────────────────────────────
  users: router({
    list: adminProcedure.query(() => getAllUsers()),
  }),

  // ─── Search ───────────────────────────────────────────────────────────────
  search: router({
    all: publicProcedure.input(z.object({ q: z.string().min(1) })).query(async ({ input }) => {
      const [productResults, blogResults] = await Promise.all([
        getProducts({ search: input.q, limit: 5 }),
        getBlogPosts({ search: input.q, status: "published", limit: 5 }),
      ]);
      return {
        products: productResults.items,
        posts: blogResults.items,
      };
    }),
  }),

  // Admin Authentication Router
  adminAuth: router({
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const admin = await getAdminByEmail(input.email);

        if (!admin || !admin.isActive) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        const passwordOk = await verifyPassword(input.password, admin.passwordHash);
        if (!passwordOk) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Invalid email or password",
          });
        }

        // Transparently upgrade legacy SHA-256 hashes to bcrypt now that
        // we've verified the password against the old scheme.
        if (isLegacyHash(admin.passwordHash)) {
          const upgradedHash = await hashPassword(input.password);
          await updateAdminPasswordHash(admin.id, upgradedHash);
        }

        // Update last login
        await updateAdminLastLogin(admin.id);

        // Set signed admin session cookie
        const token = await createAdminSessionToken({ id: admin.id, email: admin.email });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(ADMIN_COOKIE_NAME, token, { ...cookieOptions, maxAge: 86400 * 1000 });

        return {
          success: true,
          admin: {
            id: admin.id,
            email: admin.email,
            name: admin.name,
          },
        };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(ADMIN_COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    }),

    me: publicProcedure.query(({ ctx }) => {
      if (!ctx.admin) return null;
      return {
        id: ctx.admin.id,
        email: ctx.admin.email,
        name: ctx.admin.name,
      };
    }),

    list: adminProcedure.query(async () => {
      return await getAllAdmins();
    }),

    create: adminProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(6),
          name: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createAdmin(input.email, input.password, input.name);
        return { success: true };
      }),

    deactivate: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deactivateAdmin(input.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
