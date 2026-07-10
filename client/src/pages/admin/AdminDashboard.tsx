import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Package, FileText, Image, MessageSquare, FileQuestion,
  Users, TrendingUp, Clock, CheckCircle2, AlertCircle, ArrowRight
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

function StatCard({ title, value, icon: Icon, color, href }: {
  title: string; value: number | string; icon: React.ElementType; color: string; href: string;
}) {
  return (
    <Link href={href}>
      <motion.div
        whileHover={{ y: -2 }}
        className="bg-card border border-border rounded-2xl p-5 cursor-pointer hover:border-primary/30 transition-colors"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            <p className="font-heading text-3xl font-bold text-foreground">{value}</p>
          </div>
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", color)}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const { data: recentQuotes } = trpc.dashboard.recentQuotes.useQuery();
  const { data: recentInquiries } = trpc.dashboard.recentInquiries.useQuery();

  const statCards = [
    { title: "Total Products", value: stats?.products ?? 0, icon: Package, color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400", href: "/admin/products" },
    { title: "Blog Posts", value: stats?.blogPosts ?? 0, icon: FileText, color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400", href: "/admin/blog" },
    { title: "New Quotes", value: stats?.newQuotes ?? 0, icon: Image, color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400", href: "/admin/gallery" },
    { title: "Quote Requests", value: stats?.quotes ?? 0, icon: FileQuestion, color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400", href: "/admin/quotes" },
    { title: "Inquiries", value: stats?.inquiries ?? 0, icon: MessageSquare, color: "bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400", href: "/admin/inquiries" },
    { title: "New Inquiries", value: stats?.newInquiries ?? 0, icon: Users, color: "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400", href: "/admin/inquiries" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back. Here's what's happening with your business.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)
          : statCards.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07, ease: [0.23, 1, 0.32, 1] }}
              >
                <StatCard {...card} />
              </motion.div>
            ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Quotes */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <FileQuestion className="w-4 h-4 text-primary" /> Recent Quote Requests
            </h3>
            <Link href="/admin/quotes" className="text-xs text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentQuotes?.items.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">No quote requests yet.</div>
            ) : (
              recentQuotes?.items.map((quote) => (
                <Link key={quote.id} href={`/admin/quotes/${quote.id}`}>
                  <div className="px-5 py-3.5 hover:bg-accent transition-colors cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">{quote.customerName}</p>
                        <p className="text-xs text-muted-foreground">{quote.productName || "General enquiry"} · {quote.refNumber}</p>
                      </div>
                      <StatusBadge status={quote.status} />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Inquiries */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary" /> Recent Inquiries
            </h3>
            <Link href="/admin/inquiries" className="text-xs text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {recentInquiries?.items.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-muted-foreground">No inquiries yet.</div>
            ) : (
              recentInquiries?.items.map((inquiry) => (
                <Link key={inquiry.id} href={`/admin/inquiries/${inquiry.id}`}>
                  <div className="px-5 py-3.5 hover:bg-accent transition-colors cursor-pointer">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">{inquiry.name}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">{inquiry.subject || inquiry.message}</p>
                      </div>
                      <InquiryStatusBadge status={inquiry.status} />
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "Add Product", href: "/admin/products/new", icon: Package },
            { label: "New Blog Post", href: "/admin/blog/new", icon: FileText },
            { label: "Add Gallery Item", href: "/admin/gallery/new", icon: Image },
            { label: "View Quotes", href: "/admin/quotes", icon: FileQuestion },
          ].map(({ label, href, icon: Icon }) => (
            <Link key={label} href={href}>
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-background hover:bg-accent text-sm font-medium text-foreground transition-colors">
                <Icon className="w-4 h-4 text-primary" />
                {label}
              </button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    reviewing: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    quoted: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    accepted: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    completed: "bg-steel-100 text-steel-700 dark:bg-steel-900/30 dark:text-steel-400",
  };
  return <Badge className={cn("text-xs capitalize", map[status] ?? "")}>{status}</Badge>;
}

function InquiryStatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    read: "bg-amber-100 text-amber-700",
    replied: "bg-green-100 text-green-700",
    archived: "bg-steel-100 text-steel-700",
  };
  return <Badge className={cn("text-xs capitalize", map[status] ?? "")}>{status}</Badge>;
}
