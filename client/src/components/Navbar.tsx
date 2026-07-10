import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, ChevronDown, Search, Sun, Moon, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import { trpc } from "@/lib/trpc";

const navLinks = [
  { label: "Home", href: "/" },
  {
    label: "Products",
    href: "/products",
    children: [
      { label: "Box Profile", href: "/products?category=box-profile" },
      { label: "Corrugated", href: "/products?category=corrugated" },
      { label: "Tile Profile", href: "/products?category=tile-profile" },
      { label: "Colour Coated", href: "/products?category=colour-coated" },
      { label: "Aluminium Roofing", href: "/products?category=aluminium-roofing" },
      { label: "Accessories", href: "/products?category=accessories" },
    ],
  },
  { label: "Services", href: "/services" },
  { label: "Projects", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location]);

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href.split("?")[0]);
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-[9999] transition-all duration-300",
          scrolled
            ? "bg-background/95 backdrop-blur-md shadow-sm border-b border-border"
            : "bg-transparent"
        )}
      >
        {/* Top bar */}
        <div className={cn("border-b border-white/10 transition-all duration-300", scrolled ? "hidden" : "block")}>
          <div className="container flex items-center justify-between py-1.5 text-xs text-white/80">
            <span className="flex items-center gap-2">
              <Phone className="w-3 h-3" />
              +254 700 123 456 &nbsp;|&nbsp; Mon–Fri: 7:30 AM – 5:30 PM
            </span>
            <span>Kenya's Most Trusted Roofing Specialists</span>
          </div>
        </div>

        <div className="container flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5">
                <path d="M4 20 L16 8 L28 20 L28 28 L4 28 Z" fill="white" opacity="0.9" />
                <path d="M4 20 L16 8 L28 20" stroke="white" strokeWidth="2" fill="none" />
                <rect x="12" y="20" width="8" height="8" fill="white" opacity="0.7" />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span
                className={cn(
                  "font-heading font-bold text-lg leading-tight transition-colors",
                  scrolled ? "text-foreground" : "text-white"
                )}
              >
                SteelCrest
              </span>
              <span
                className={cn(
                  "text-[10px] font-medium tracking-widest uppercase transition-colors",
                  scrolled ? "text-muted-foreground" : "text-white/70"
                )}
              >
                Mabati
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) =>
              link.children ? (
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(link.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    className={cn(
                      "flex items-center gap-1 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                      scrolled ? "text-foreground hover:text-primary hover:bg-accent" : "text-white/90 hover:text-white hover:bg-white/10",
                      isActive(link.href) && (scrolled ? "text-primary" : "text-white")
                    )}
                  >
                    {link.label}
                    <ChevronDown className={cn("w-3.5 h-3.5 transition-transform duration-200", openDropdown === link.label && "rotate-180")} />
                  </button>
                  <AnimatePresence>
                    {openDropdown === link.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                        className="absolute top-full left-0 mt-1 w-52 bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
                      >
                        {link.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            className="block px-4 py-2.5 text-sm text-popover-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  className={cn(
                    "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    scrolled ? "text-foreground hover:text-primary hover:bg-accent" : "text-white/90 hover:text-white hover:bg-white/10",
                    isActive(link.href) && (scrolled ? "text-primary font-semibold" : "text-white font-semibold")
                  )}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className={cn(
                "p-2 rounded-md transition-colors",
                scrolled ? "text-foreground hover:bg-accent" : "text-white/80 hover:bg-white/10"
              )}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link href="/admin-login" className="hidden md:block">
              <Button size="sm" variant="outline" className="gap-1.5">
                <LogIn className="w-3.5 h-3.5" />
                Admin
              </Button>
            </Link>

            <Link href="/quote" className="hidden md:block">
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
                Get a Quote
              </Button>
            </Link>

            <button
              className={cn("lg:hidden p-2 rounded-md", scrolled ? "text-foreground" : "text-white")}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 bg-background shadow-2xl overflow-y-auto lg:hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-border">
                <span className="font-heading font-bold text-lg text-foreground">SteelCrest Mabati</span>
                <button onClick={() => setMobileOpen(false)} className="p-2 rounded-md hover:bg-accent">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="p-4 space-y-1">
                {navLinks.map((link) => (
                  <div key={link.label}>
                    <Link
                      href={link.href}
                      className={cn(
                        "block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                        isActive(link.href) ? "bg-primary/10 text-primary" : "text-foreground hover:bg-accent"
                      )}
                    >
                      {link.label}
                    </Link>
                    {link.children && (
                      <div className="ml-4 mt-1 space-y-1">
                        {link.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            className="block px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
                <div className="pt-4">
                  <Link href="/quote">
                    <Button className="w-full">Get a Free Quote</Button>
                  </Link>
                </div>
              </nav>
              <div className="p-4 border-t border-border">
                <p className="text-xs text-muted-foreground">+254 700 123 456</p>
                <p className="text-xs text-muted-foreground">info@steelcrestmabati.co.ke</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
