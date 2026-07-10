import { useLocation, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  LayoutDashboard, Package, FileText, Image, MessageSquare,
  FileQuestion, Users, Settings, Home, Star, Wrench, ChevronRight, LogOut, Menu, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: Wrench },
  { label: "Services", href: "/admin/services", icon: Wrench },
  { label: "Blog Posts", href: "/admin/blog", icon: FileText },
  { label: "Gallery", href: "/admin/gallery", icon: Image },
  { label: "Testimonials", href: "/admin/testimonials", icon: Star },
  { label: "Quote Requests", href: "/admin/quotes", icon: FileQuestion },
  { label: "Inquiries", href: "/admin/inquiries", icon: MessageSquare },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [pathname, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: admin, isLoading } = trpc.adminAuth.me.useQuery();
  const logoutMutation = trpc.adminAuth.logout.useMutation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-3 w-64">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-8 w-5/6" />
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <LayoutDashboard className="w-8 h-8 text-primary" />
          </div>
          <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Admin Dashboard</h2>
          <p className="text-muted-foreground mb-6">You need to be logged in to access the admin dashboard. Click the Admin button in the navigation to sign in.</p>
          <div className="flex gap-3 justify-center">
            <a href="/admin-login" className="inline-block">
              <Button className="bg-primary hover:bg-primary/90">Go to Login</Button>
            </a>
            <a href="/" className="inline-block">
              <Button variant="outline">Back to Website</Button>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    setLocation("/admin-login");
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Sidebar */}
      <>
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside className={cn(
          "fixed top-0 left-0 bottom-0 z-50 w-60 bg-card border-r border-border flex flex-col transition-transform duration-300 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          {/* Logo */}
          <div className="flex items-center justify-between h-14 px-4 border-b border-border">
            <Link href="/admin" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <svg viewBox="0 0 32 32" fill="none" className="w-4 h-4">
                  <path d="M4 20 L16 8 L28 20 L28 28 L4 28 Z" fill="white" opacity="0.9" />
                  <path d="M4 20 L16 8 L28 20" stroke="white" strokeWidth="2" fill="none" />
                  <rect x="12" y="20" width="8" height="8" fill="white" opacity="0.7" />
                </svg>
              </div>
              <span className="font-heading font-bold text-sm text-foreground">SteelCrest Admin</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded hover:bg-accent">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 overflow-y-auto py-3 px-2">
            <div className="space-y-0.5">
              {navItems.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href}>
                  <div
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer",
                      isActive(href)
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                  </div>
                </Link>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <Link href="/">
                <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer">
                  <Home className="w-4 h-4" /> View Website
                </div>
              </Link>
            </div>
          </nav>

          {/* User */}
          <div className="border-t border-border p-3">
            <div className="flex items-center gap-2.5 px-2 py-2">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                {admin?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{admin?.name || admin?.email}</p>
                <p className="text-[10px] text-muted-foreground">Administrator</p>
              </div>
              <button onClick={handleLogout} className="p-1 rounded hover:bg-accent text-muted-foreground hover:text-foreground">
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>
      </>

      {/* Main Content */}
      <div className="flex-1 lg:ml-60 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-14 bg-card border-b border-border flex items-center px-4 gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-accent"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span>Admin</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium capitalize">
              {pathname === "/admin" ? "Overview" : pathname.replace("/admin/", "").replace(/\//g, " ")}
            </span>
          </div>
        </header>

        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
