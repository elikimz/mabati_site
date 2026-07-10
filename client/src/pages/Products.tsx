import { useState, useEffect } from "react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, ChevronRight, Star, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

const PRODUCT_IMAGES = [
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=70",
  "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&q=70",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=400&q=70",
  "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=400&q=70",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&q=70",
  "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400&q=70",
];

export default function Products() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const initialCategory = params.get("category") ?? "";

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [page, setPage] = useState(0);
  const limit = 12;

  const { data: categories } = trpc.categories.list.useQuery();
  const { data, isLoading } = trpc.products.list.useQuery({
    search: search || undefined,
    categoryId: selectedCategory
      ? categories?.find((c) => c.slug === selectedCategory)?.id
      : undefined,
    limit,
    offset: page * limit,
  });

  const products = data?.items ?? [];
  const total = data?.total ?? 0;

  useEffect(() => {
    setSelectedCategory(params.get("category") ?? "");
    setPage(0);
  }, [searchStr]);

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-steel-900 to-steel-800 py-20">
        <div className="container text-center">
          <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">Product Catalogue</Badge>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Premium Roofing Sheets
          </h1>
          <p className="text-white/70 max-w-xl mx-auto">
            Browse our complete range of high-quality mabati sheets, accessories, and roofing solutions — all backed by industry-leading warranties.
          </p>
        </div>
      </section>

      <section className="section-py bg-background">
        <div className="container">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Filters */}
            <aside className="lg:w-64 flex-shrink-0">
              <div className="bg-card border border-border rounded-2xl p-5 sticky top-24 z-40">
                <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> Filter Products
                </h3>

                {/* Search */}
                <div className="relative mb-5">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                    className="pl-9"
                  />
                </div>

                {/* Categories */}
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Category</h4>
                  <div className="space-y-1">
                    <button
                      onClick={() => { setSelectedCategory(""); setPage(0); }}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                        !selectedCategory ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-accent"
                      )}
                    >
                      All Products
                    </button>
                    {categories?.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => { setSelectedCategory(cat.slug); setPage(0); }}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                          selectedCategory === cat.slug ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-accent"
                        )}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-6">
                <p className="text-sm text-muted-foreground">
                  {isLoading ? "Loading..." : `${total} product${total !== 1 ? "s" : ""} found`}
                </p>
              </div>

              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="rounded-2xl overflow-hidden border border-border">
                      <Skeleton className="h-48 w-full" />
                      <div className="p-5 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-8 w-1/2 mt-4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-20">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">No products found</h3>
                  <p className="text-muted-foreground text-sm">Try adjusting your search or filter criteria.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map((product, i) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }}
                    >
                      <Link href={`/products/${product.slug}`}>
                        <div className="group bg-card border border-border rounded-2xl overflow-hidden hover-lift cursor-pointer">
                          <div className="relative h-48 overflow-hidden bg-steel-100 dark:bg-steel-800">
                            <img
                              src={PRODUCT_IMAGES[i % PRODUCT_IMAGES.length]}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            {product.isFeatured && (
                              <div className="absolute top-3 left-3">
                                <Badge className="bg-primary text-primary-foreground text-xs">Featured</Badge>
                              </div>
                            )}
                            <div className="absolute top-3 right-3">
                              <Badge variant="secondary" className={cn("text-xs", product.inStock ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-700")}>
                                {product.inStock ? "In Stock" : "Out of Stock"}
                              </Badge>
                            </div>
                          </div>
                          <div className="p-5">
                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1 mb-1">{product.name}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{product.shortDescription}</p>
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="text-xs text-muted-foreground">From</span>
                                <div className="font-bold text-foreground">KES {product.pricePerSheet?.toLocaleString()}</div>
                              </div>
                              <div className="flex items-center gap-1 text-primary text-sm font-medium">
                                View Details <ChevronRight className="w-4 h-4" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {total > limit && (
                <div className="flex justify-center gap-2 mt-10">
                  <Button variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
                  <span className="flex items-center px-4 text-sm text-muted-foreground">
                    Page {page + 1} of {Math.ceil(total / limit)}
                  </span>
                  <Button variant="outline" disabled={(page + 1) * limit >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
