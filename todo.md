# SteelCrest Mabati – Project TODO

## Phase 1: Foundation & Database
- [x] Design brand identity (colors, typography, CSS variables)
- [x] Create comprehensive database schema (products, categories, blog, gallery, quotes, inquiries, testimonials, settings)
- [x] Run migrations and apply SQL
- [x] Seed realistic sample data (products, categories, blog posts, gallery, testimonials)

## Phase 2: Backend API (tRPC Routers)
- [x] Products router (list, detail, filter by category/gauge/color, featured)
- [x] Categories router (list, CRUD)
- [x] Blog router (list, detail, by category/tag, search, CRUD)
- [x] Gallery router (list, by category, CRUD)
- [x] Quotes router (submit, list, update status, CRUD)
- [x] Inquiries router (submit, list, update status, CRUD)
- [x] Testimonials router (list, CRUD)
- [x] Settings router (get, update, bulk update)
- [x] Services router (list, CRUD)
- [x] Search router (cross-entity search)
- [x] Dashboard stats router (admin only)
- [x] Users router (admin only)

## Phase 3: Public Frontend
- [x] Global layout (Navbar with mega-menu, Footer with links/social)
- [x] Home page (Hero, Stats, Featured Products, Services Overview, Projects, Testimonials, CTA, FAQ)
- [x] Products catalog page (grid, filter sidebar: category/gauge/color/profile)
- [x] Product detail page (images, specs, pricing, related products, quote CTA)
- [x] Services page (installation, delivery, consultation, warranty cards)
- [x] Projects/Gallery page (masonry grid, category filter, lightbox zoom)
- [x] Quote request form page (multi-field form, submission)
- [x] Contact page (form, Google Maps embed, business hours, WhatsApp button)
- [x] Blog listing page (grid, category filter, search)
- [x] Blog post detail page (content, author, tags, related posts)
- [x] About page (story, mission, values, team, timeline, certifications)
- [x] WhatsApp floating button
- [x] 404 page

## Phase 4: Admin Dashboard
- [x] Admin layout (DashboardLayout with sidebar nav)
- [x] Dashboard overview (stats cards, recent activity, quick actions)
- [x] Product management (list, create, edit, delete, feature toggle)
- [x] Blog management (list, create/edit, drafts, publish)
- [x] Gallery management (grid, add, edit, delete)
- [x] Quote requests management (list, view detail, status update)
- [x] Customer inquiries management (list, view, respond, archive)
- [x] Testimonials management (list, create, edit, delete)
- [x] Users management (read-only list)
- [x] Settings panel (site info, contact details, social links, SEO defaults)

## Phase 5: SEO & Polish
- [x] Meta tags and Open Graph in index.html
- [x] Structured data (JSON-LD) for Organization and LocalBusiness
- [x] XML sitemap (/sitemap.xml)
- [x] robots.txt
- [x] Google Fonts (Playfair Display + Inter)
- [x] Loading skeletons on all data-fetching pages
- [x] Zero TypeScript errors

## Phase 6: Testing & Delivery
- [x] Vitest unit tests for all routers (11 tests passing)
- [x] Final checkpoint and documentation

## Future Enhancements
- [ ] Email notifications for new quote requests (owner notifications)
- [ ] Image upload for products/gallery via S3
- [ ] Blog rich text editor
- [ ] Customer portal for tracking quotes
- [ ] WhatsApp Business API integration
- [ ] Dark/light mode toggle
