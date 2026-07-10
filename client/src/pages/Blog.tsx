import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Calendar, User, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";

const BLOG_IMAGES = [
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600&q=70",
  "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&q=70",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&q=70",
  "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&q=70",
];

const CATEGORIES = ["All", "Buying Guide", "Product Comparison", "Maintenance", "Design Guide", "News"];

export default function Blog() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [page, setPage] = useState(0);
  const limit = 9;

  const { data, isLoading } = trpc.blog.list.useQuery({
    status: "published",
    search: search || undefined,
    category: selectedCategory !== "All" ? selectedCategory : undefined,
    limit,
    offset: page * limit,
  });

  const posts = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-steel-900 to-steel-800 py-20">
        <div className="container text-center">
          <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">Blog & News</Badge>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Roofing Insights & News
          </h1>
          <p className="text-white/70 max-w-xl mx-auto">
            Expert guides, product comparisons, maintenance tips, and company news from the SteelCrest team.
          </p>
          <div className="mt-8 max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:bg-white/15"
            />
          </div>
        </div>
      </section>

      <section className="section-py bg-background">
        <div className="container">
          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-10 justify-center">
            {CATEGORIES.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => { setSelectedCategory(cat); setPage(0); }}
                className="rounded-full"
              >
                {cat}
              </Button>
            ))}
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No articles found. Try a different search or category.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, ease: [0.23, 1, 0.32, 1] }}
                >
                  <Link href={`/blog/${post.slug}`}>
                    <div className="group bg-card border border-border rounded-2xl overflow-hidden hover-lift cursor-pointer h-full">
                      <div className="h-48 overflow-hidden">
                        <img
                          src={BLOG_IMAGES[i % BLOG_IMAGES.length]}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5">
                        {post.category && <Badge variant="secondary" className="text-xs mb-3">{post.category}</Badge>}
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">{post.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{post.excerpt}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground border-t border-border pt-4">
                          <span className="flex items-center gap-1.5"><User className="w-3 h-3" />{post.authorName}</span>
                          {post.publishedAt && (
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3 h-3" />
                              {new Date(post.publishedAt).toLocaleDateString("en-KE", { month: "short", day: "numeric", year: "numeric" })}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {total > limit && (
            <div className="flex justify-center gap-2 mt-10">
              <Button variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page + 1} of {Math.ceil(total / limit)}</span>
              <Button variant="outline" disabled={(page + 1) * limit >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
