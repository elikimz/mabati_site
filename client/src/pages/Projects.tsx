import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, Calendar, ZoomIn } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";
type GalleryItem = { id: number; title: string; description: string | null; imageUrl: string; category: string | null; location: string | null; completedAt: string | null; isFeatured: boolean | null; isActive: boolean | null; sortOrder: number | null; createdAt: Date; updatedAt: Date; thumbnailUrl: string | null; };

const CATEGORIES = ["All", "Residential", "Commercial", "Industrial", "Institutional"];

export default function Projects() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const { data, isLoading } = trpc.gallery.list.useQuery({
    category: selectedCategory !== "All" ? selectedCategory : undefined,
  });
  const items = data?.items ?? [];

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-steel-900 to-steel-800 py-20">
        <div className="container text-center">
          <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">Our Portfolio</Badge>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Completed Projects
          </h1>
          <p className="text-white/70 max-w-xl mx-auto">
            Browse our portfolio of completed roofing projects across Kenya — from residential homes to large commercial complexes.
          </p>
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
                onClick={() => setSelectedCategory(cat)}
                className="rounded-full"
              >
                {cat}
              </Button>
            ))}
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {items.map((item, i) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.05, ease: [0.23, 1, 0.32, 1] }}
                    className="group relative rounded-2xl overflow-hidden cursor-pointer"
                    onClick={() => setLightbox(item)}
                  >
                    <div className="h-72 overflow-hidden">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <ZoomIn className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                      <Badge className="bg-primary/80 text-white text-xs mb-2">{item.category}</Badge>
                      <h3 className="font-semibold text-white">{item.title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-white/70">
                        {item.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{item.location}</span>}
                        {item.completedAt && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{item.completedAt}</span>}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ ease: [0.23, 1, 0.32, 1] }}
              className="relative max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setLightbox(null)}
                className="absolute -top-10 right-0 text-white/70 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
              <img src={lightbox.imageUrl} alt={lightbox.title} className="w-full rounded-2xl" />
              <div className="mt-4 text-white">
                <h3 className="font-heading text-xl font-bold">{lightbox.title}</h3>
                <p className="text-white/70 text-sm mt-1">{lightbox.description}</p>
                <div className="flex items-center gap-4 mt-2 text-xs text-white/50">
                  {lightbox.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{lightbox.location}</span>}
                  {lightbox.completedAt && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{lightbox.completedAt}</span>}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PublicLayout>
  );
}
