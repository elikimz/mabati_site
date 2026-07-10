import { useRef } from "react";
import { Link } from "wouter";
import { motion, useInView } from "framer-motion";
import {
  ArrowRight, CheckCircle2, Star, Truck, HardHat, MessageSquare,
  Wrench, Shield, Award, ChevronRight, Quote, Phone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

// ─── Animation helpers ────────────────────────────────────────────────────────
function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.23, 1, 0.32, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-steel-900/95 via-steel-900/80 to-steel-900/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-steel-900/60 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="container relative z-10 pt-24 pb-20">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            <Badge className="bg-primary/20 text-primary border-primary/30 mb-6 text-xs font-semibold tracking-wider uppercase">
              Kenya's Most Trusted Roofing Specialists
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
            className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] mb-6"
          >
            Premium Roofing,{" "}
            <span className="text-gradient bg-gradient-to-r from-brand-300 to-brand-500" style={{ WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Built to Last
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="text-lg text-white/75 leading-relaxed mb-8 max-w-xl"
          >
            From box profile to tile profile, corrugated to aluminium — SteelCrest Mabati supplies and installs Kenya's finest roofing solutions with a 25-year warranty guarantee.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.23, 1, 0.32, 1] }}
            className="flex flex-wrap gap-4 mb-10"
          >
            <Link href="/quote">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg px-8">
                Get a Free Quote <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="/products">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent px-8">
                Browse Products
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-wrap gap-5"
          >
            {["25-Year Warranty", "Nationwide Delivery", "Free Consultation", "Certified Installation"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-white/70">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                {item}
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-white/40 tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-px h-8 bg-gradient-to-b from-white/40 to-transparent"
        />
      </motion.div>
    </section>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function Stats() {
  const stats = [
    { value: "2,400+", label: "Projects Completed" },
    { value: "15,000+", label: "Happy Customers" },
    { value: "18 Years", label: "Industry Experience" },
    { value: "47 Counties", label: "Nationwide Coverage" },
  ];

  return (
    <section className="bg-primary">
      <div className="container py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <FadeUp key={stat.label} delay={i * 0.1}>
              <div className="text-center">
                <div className="font-heading text-4xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-white/70 font-medium">{stat.label}</div>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Featured Products ────────────────────────────────────────────────────────
function FeaturedProducts() {
  const { data, isLoading } = trpc.products.list.useQuery({ featured: true, limit: 4 });
  const products = data?.items ?? [];

  return (
    <section className="section-py bg-background">
      <div className="container">
        <FadeUp>
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 text-primary border-primary/30">Our Products</Badge>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              Premium Roofing Sheets
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Engineered for Kenya's climate — every sheet is backed by industry-leading warranties and manufactured to the highest specifications.
            </p>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden border border-border">
                  <Skeleton className="h-48 w-full" />
                  <div className="p-5 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              ))
            : products.map((product, i) => (
                <FadeUp key={product.id} delay={i * 0.1}>
                  <Link href={`/products/${product.slug}`}>
                    <div className="group rounded-2xl overflow-hidden border border-border bg-card hover-lift cursor-pointer">
                      <div className="relative h-48 overflow-hidden bg-steel-100 dark:bg-steel-800">
                        <img
                          src={`https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=70&sig=${product.id}`}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-primary text-primary-foreground text-xs">Featured</Badge>
                        </div>
                        {product.inStock ? (
                          <div className="absolute top-3 right-3">
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">In Stock</Badge>
                          </div>
                        ) : null}
                      </div>
                      <div className="p-5">
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{product.shortDescription}</p>
                        <div className="mt-4 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-muted-foreground">From</span>
                            <div className="font-bold text-foreground">
                              KES {product.pricePerSheet?.toLocaleString()}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-primary text-sm font-medium">
                            View <ChevronRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </FadeUp>
              ))}
        </div>

        <FadeUp className="text-center mt-10">
          <Link href="/products">
            <Button variant="outline" size="lg">
              View All Products <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Why Choose Us ────────────────────────────────────────────────────────────
function WhyUs() {
  const reasons = [
    { icon: Shield, title: "25-Year Warranty", desc: "Every product is backed by our industry-leading warranty, giving you complete peace of mind." },
    { icon: Award, title: "Certified Quality", desc: "All sheets meet Kenya Bureau of Standards specifications and international quality benchmarks." },
    { icon: Truck, title: "Nationwide Delivery", desc: "Fast, reliable delivery to all 47 counties. Same-day dispatch for in-stock items in Nairobi." },
    { icon: HardHat, title: "Expert Installation", desc: "Our certified installation teams bring decades of experience to every project, large or small." },
    { icon: MessageSquare, title: "Free Consultation", desc: "Our roofing specialists will help you choose the right product for your project and budget." },
    { icon: Wrench, title: "After-Sales Support", desc: "We don't disappear after the sale. Our maintenance team is available for the lifetime of your roof." },
  ];

  return (
    <section className="section-py bg-muted/30">
      <div className="container">
        <FadeUp>
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 text-primary border-primary/30">Why SteelCrest</Badge>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              The SteelCrest Difference
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Eighteen years of excellence, 15,000+ satisfied customers, and a commitment to quality that never wavers.
            </p>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((reason, i) => (
            <FadeUp key={reason.title} delay={i * 0.08}>
              <div className="bg-card border border-border rounded-2xl p-6 hover-lift">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <reason.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2">{reason.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{reason.desc}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Services Overview ────────────────────────────────────────────────────────
function ServicesOverview() {
  const { data: services, isLoading } = trpc.services.list.useQuery({ featured: true });

  return (
    <section className="section-py bg-background">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <FadeUp>
            <Badge variant="outline" className="mb-4 text-primary border-primary/30">Our Services</Badge>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-6">
              End-to-End Roofing Solutions
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              From the first consultation to the final inspection, SteelCrest handles every aspect of your roofing project. We supply, deliver, install, and maintain — so you only need one call.
            </p>
            <div className="space-y-4">
              {isLoading
                ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)
                : services?.slice(0, 3).map((service) => (
                    <div key={service.id} className="flex items-start gap-4 p-4 rounded-xl border border-border bg-card">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-foreground">{service.name}</h4>
                        <p className="text-sm text-muted-foreground mt-0.5">{service.shortDescription}</p>
                      </div>
                    </div>
                  ))}
            </div>
            <div className="mt-8">
              <Link href="/services">
                <Button>
                  All Services <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </FadeUp>

          <FadeUp delay={0.2}>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=700&q=80"
                alt="Professional roofing installation"
                className="rounded-2xl shadow-2xl w-full object-cover h-[500px]"
              />
              <div className="absolute -bottom-6 -left-6 bg-card border border-border rounded-2xl p-5 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Award className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold text-foreground text-lg">2,400+</div>
                    <div className="text-xs text-muted-foreground">Projects Completed</div>
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── Featured Projects ────────────────────────────────────────────────────────
function FeaturedProjects() {
  const { data, isLoading } = trpc.gallery.list.useQuery({ featured: true, limit: 3 });
  const items = data?.items ?? [];

  return (
    <section className="section-py bg-steel-900">
      <div className="container">
        <FadeUp>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">Our Work</Badge>
              <h2 className="font-heading text-4xl md:text-5xl font-bold text-white">
                Recent Projects
              </h2>
            </div>
            <Link href="/projects">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
                View All Projects <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)
            : items.map((item, i) => (
                <FadeUp key={item.id} delay={i * 0.1}>
                  <Link href="/projects">
                    <div className="group relative h-72 rounded-2xl overflow-hidden cursor-pointer">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-5">
                        <Badge className="bg-primary/80 text-white text-xs mb-2">{item.category}</Badge>
                        <h3 className="font-semibold text-white">{item.title}</h3>
                        <p className="text-xs text-white/60 mt-1">{item.location}</p>
                      </div>
                    </div>
                  </Link>
                </FadeUp>
              ))}
        </div>
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
function Testimonials() {
  const { data: testimonials, isLoading } = trpc.testimonials.list.useQuery({ featured: true });

  return (
    <section className="section-py bg-background">
      <div className="container">
        <FadeUp>
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 text-primary border-primary/30">Testimonials</Badge>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              What Our Customers Say
            </h2>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)
            : testimonials?.map((t, i) => (
                <FadeUp key={t.id} delay={i * 0.1}>
                  <div className="bg-card border border-border rounded-2xl p-6 hover-lift">
                    <Quote className="w-8 h-8 text-primary/30 mb-3" />
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-4">"{t.content}"</p>
                    <div className="flex items-center gap-1 mb-3">
                      {Array.from({ length: t.rating ?? 5 }).map((_, j) => (
                        <Star key={j} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <div>
                      <div className="font-semibold text-foreground text-sm">{t.customerName}</div>
                      <div className="text-xs text-muted-foreground">{t.customerTitle} · {t.location}</div>
                    </div>
                  </div>
                </FadeUp>
              ))}
        </div>
      </div>
    </section>
  );
}

// ─── Blog Preview ─────────────────────────────────────────────────────────────
function BlogPreview() {
  const { data, isLoading } = trpc.blog.list.useQuery({ status: "published", limit: 3 });
  const posts = data?.items ?? [];

  return (
    <section className="section-py bg-muted/30">
      <div className="container">
        <FadeUp>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <Badge variant="outline" className="mb-4 text-primary border-primary/30">Blog & News</Badge>
              <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground">
                Roofing Insights
              </h2>
            </div>
            <Link href="/blog">
              <Button variant="outline">
                All Articles <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)
            : posts.map((post, i) => (
                <FadeUp key={post.id} delay={i * 0.1}>
                  <Link href={`/blog/${post.slug}`}>
                    <div className="group bg-card border border-border rounded-2xl overflow-hidden hover-lift cursor-pointer">
                      <div className="h-44 overflow-hidden bg-steel-100 dark:bg-steel-800">
                        <img
                          src={`https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=70&sig=blog${post.id}`}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5">
                        <Badge variant="secondary" className="text-xs mb-3">{post.category}</Badge>
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">{post.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                          <span>{post.authorName}</span>
                          <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" }) : ""}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </FadeUp>
              ))}
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
function FAQ() {
  const faqs = [
    { q: "What is the difference between gauge 30 and gauge 28 mabati?", a: "Gauge numbers in mabati refer to the thickness of the steel sheet. Gauge 30 is thinner (approximately 0.30 mm) and more affordable, while gauge 28 is thicker (approximately 0.40 mm) and more durable. For residential use, we recommend gauge 28 or 30 depending on your budget and the span between purlins." },
    { q: "Do you offer delivery outside Nairobi?", a: "Yes, we deliver to all 47 counties in Kenya. Delivery times vary by location — typically 1–2 days for major towns and 3–5 days for remote areas. Delivery costs are calculated based on quantity and destination." },
    { q: "Can I get custom-cut lengths?", a: "Absolutely. All our roofing sheets can be cut to your exact specifications. Custom lengths are available for all profiles. Simply provide your measurements when placing your order." },
    { q: "What warranty do your products carry?", a: "Our product warranties vary by range: standard galvanised sheets carry a 15-year warranty, Zincalume® products carry 25 years, and our aluminium range carries 40 years. All warranties cover structural integrity and corrosion resistance." },
    { q: "Do you provide installation services?", a: "Yes, we have certified installation teams available throughout Kenya. Our installation service includes a free site assessment, material estimation, professional installation, and a 2-year workmanship warranty." },
    { q: "How do I request a quote?", a: "You can request a quote through our website's quote form, by calling +254 700 123 456, or by visiting our showroom in Industrial Area, Nairobi. We typically respond to quote requests within 24 hours." },
  ];

  return (
    <section className="section-py bg-background">
      <div className="container max-w-3xl">
        <FadeUp>
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4 text-primary border-primary/30">FAQ</Badge>
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
              Frequently Asked Questions
            </h2>
          </div>
        </FadeUp>
        <FadeUp delay={0.1}>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border border-border rounded-xl px-5 bg-card">
                <AccordionTrigger className="text-left font-semibold text-foreground hover:text-primary hover:no-underline py-4">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm leading-relaxed pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── CTA Banner ───────────────────────────────────────────────────────────────
function CTABanner() {
  return (
    <section className="section-py bg-gradient-to-br from-steel-900 to-steel-800 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary rounded-full blur-3xl" />
      </div>
      <div className="container relative text-center">
        <FadeUp>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Start Your Roofing Project Today
          </h2>
          <p className="text-white/70 max-w-xl mx-auto mb-8">
            Get a free, no-obligation quote from our roofing specialists. We'll help you choose the right products and provide a detailed estimate within 24 hours.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/quote">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground px-10">
                Get Free Quote <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <a href="tel:+254700123456">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 bg-transparent px-10">
                <Phone className="mr-2 w-4 h-4" /> Call Now
              </Button>
            </a>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Home() {
  return (
    <PublicLayout transparentNav>
      <Hero />
      <Stats />
      <FeaturedProducts />
      <WhyUs />
      <ServicesOverview />
      <FeaturedProjects />
      <Testimonials />
      <BlogPreview />
      <FAQ />
      <CTABanner />
    </PublicLayout>
  );
}
