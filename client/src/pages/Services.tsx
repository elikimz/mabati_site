import { Link } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight, Truck, HardHat, MessageSquare, Ruler, Wrench, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import PublicLayout from "@/components/PublicLayout";
import { trpc } from "@/lib/trpc";

const iconMap: Record<string, React.ElementType> = {
  Truck, HardHat, MessageSquare, Ruler, Wrench, Settings,
};

export default function Services() {
  const { data: services, isLoading } = trpc.services.list.useQuery();

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-steel-900 to-steel-800 py-20">
        <div className="container text-center">
          <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">Our Services</Badge>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            End-to-End Roofing Services
          </h1>
          <p className="text-white/70 max-w-xl mx-auto">
            From supply and delivery to professional installation and ongoing maintenance — SteelCrest handles every aspect of your roofing project.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section-py bg-background">
        <div className="container">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services?.map((service, i) => {
                const Icon = iconMap[service.icon ?? ""] ?? CheckCircle2;
                const features = service.features as string[] | null;
                return (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, ease: [0.23, 1, 0.32, 1] }}
                    id={service.slug}
                    className="bg-card border border-border rounded-2xl p-6 hover-lift"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-heading text-xl font-bold text-foreground mb-2">{service.name}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4">{service.shortDescription}</p>
                    {features && features.length > 0 && (
                      <ul className="space-y-2">
                        {features.slice(0, 3).map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="section-py bg-muted/30">
        <div className="container text-center">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-muted-foreground max-w-lg mx-auto mb-8">
            Contact us today for a free consultation and quotation. Our team is ready to help with your roofing project.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/quote"><Button size="lg">Get a Free Quote <ArrowRight className="ml-2 w-4 h-4" /></Button></Link>
            <Link href="/contact"><Button size="lg" variant="outline">Contact Us</Button></Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
