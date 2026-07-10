import { useState } from "react";
import { Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, MessageCircle, FileText, Star, ChevronRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";

const DETAIL_IMAGES = [
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=700&q=80",
  "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=700&q=80",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=700&q=80",
];

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [activeImage, setActiveImage] = useState(0);
  const { data: product, isLoading } = trpc.products.bySlug.useQuery({ slug: slug ?? "" }, { enabled: !!slug });

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container py-16">
          <div className="grid lg:grid-cols-2 gap-12">
            <Skeleton className="h-96 rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-12 w-1/2 mt-8" />
            </div>
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!product) {
    return (
      <PublicLayout>
        <div className="container py-32 text-center">
          <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Product Not Found</h2>
          <Link href="/products"><Button>Browse Products</Button></Link>
        </div>
      </PublicLayout>
    );
  }

  const specs = product.specs as Record<string, string> | null;
  const features = product.features as string[] | null;
  const benefits = product.benefits as string[] | null;
  const colors = product.availableColors as string[] | null;
  const gauges = product.availableGauges as string[] | null;
  const sizes = product.availableSizes as string[] | null;

  return (
    <PublicLayout>
      {/* Breadcrumb */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container py-3">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-foreground font-medium line-clamp-1">{product.name}</span>
          </nav>
        </div>
      </div>

      <section className="section-py bg-background">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Images */}
            <div>
              <motion.div
                key={activeImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-2xl overflow-hidden h-96 bg-steel-100 dark:bg-steel-800 mb-4"
              >
                <img
                  src={DETAIL_IMAGES[activeImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <div className="flex gap-3">
                {DETAIL_IMAGES.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${activeImage === i ? "border-primary" : "border-border"}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Info */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                {product.isFeatured && <Badge className="bg-primary text-primary-foreground text-xs">Featured</Badge>}
                <Badge variant="secondary" className={product.inStock ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs" : "bg-red-100 text-red-700 text-xs"}>
                  {product.inStock ? "In Stock" : "Out of Stock"}
                </Badge>
              </div>

              <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-3">{product.name}</h1>
              <p className="text-muted-foreground leading-relaxed mb-6">{product.shortDescription}</p>

              {/* Pricing */}
              <div className="flex gap-6 mb-6 p-4 bg-muted/50 rounded-xl">
                {product.pricePerSheet && (
                  <div>
                    <div className="text-xs text-muted-foreground">Price per Sheet</div>
                    <div className="font-bold text-2xl text-foreground">KES {product.pricePerSheet.toLocaleString()}</div>
                  </div>
                )}
                {product.pricePerMetre && (
                  <div>
                    <div className="text-xs text-muted-foreground">Price per Metre</div>
                    <div className="font-bold text-2xl text-foreground">KES {product.pricePerMetre.toLocaleString()}</div>
                  </div>
                )}
              </div>

              {/* Available Options */}
              {colors && colors.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Available Colours</h4>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((c) => (
                      <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {gauges && gauges.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Available Gauges</h4>
                  <div className="flex flex-wrap gap-2">
                    {gauges.map((g) => (
                      <Badge key={g} variant="outline" className="text-xs">{g}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {sizes && sizes.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Available Lengths</h4>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((s) => (
                      <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link href={`/quote?product=${encodeURIComponent(product.name)}&productId=${product.id}`} className="flex-1">
                  <Button className="w-full" size="lg">
                    <FileText className="mr-2 w-4 h-4" /> Request Quote
                  </Button>
                </Link>
                <a
                  href={`https://wa.me/254700123456?text=Hello%2C%20I%27m%20interested%20in%20${encodeURIComponent(product.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full" size="lg">
                    <MessageCircle className="mr-2 w-4 h-4" /> WhatsApp Enquiry
                  </Button>
                </a>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-16">
            <Tabs defaultValue="description">
              <TabsList className="mb-8">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="specs">Specifications</TabsTrigger>
                <TabsTrigger value="features">Features & Benefits</TabsTrigger>
              </TabsList>

              <TabsContent value="description">
                <div className="max-w-3xl text-muted-foreground leading-relaxed">
                  {product.description}
                </div>
              </TabsContent>

              <TabsContent value="specs">
                {specs ? (
                  <div className="max-w-2xl">
                    <div className="divide-y divide-border border border-border rounded-xl overflow-hidden">
                      {Object.entries(specs).map(([key, value]) => (
                        <div key={key} className="flex items-center px-5 py-3.5 bg-card">
                          <span className="w-1/2 text-sm font-medium text-foreground capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                          <span className="w-1/2 text-sm text-muted-foreground">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No specifications available.</p>
                )}
              </TabsContent>

              <TabsContent value="features">
                <div className="grid md:grid-cols-2 gap-8 max-w-3xl">
                  {features && features.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-foreground mb-4">Key Features</h4>
                      <ul className="space-y-3">
                        {features.map((f) => (
                          <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground">
                            <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {benefits && benefits.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-foreground mb-4">Benefits</h4>
                      <ul className="space-y-3">
                        {benefits.map((b) => (
                          <li key={b} className="flex items-start gap-3 text-sm text-muted-foreground">
                            <Star className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
