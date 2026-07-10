import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Award, Users, Building2, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PublicLayout from "@/components/PublicLayout";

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

const values = [
  { icon: Award, title: "Quality First", desc: "Every product we sell meets or exceeds Kenya Bureau of Standards specifications. We never compromise on quality." },
  { icon: Users, title: "Customer Focus", desc: "Our customers are at the heart of everything we do. We listen, advise, and deliver solutions that truly meet their needs." },
  { icon: Building2, title: "Integrity", desc: "We operate with complete transparency in pricing, specifications, and timelines. No hidden costs, no surprises." },
  { icon: Leaf, title: "Sustainability", desc: "We are committed to environmentally responsible sourcing and manufacturing practices that protect Kenya's future." },
];

const team = [
  { name: "James Mwangi", title: "Managing Director", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80" },
  { name: "Grace Wanjiku", title: "Head of Sales", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80" },
  { name: "Peter Ochieng", title: "Technical Director", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80" },
  { name: "Mary Njoroge", title: "Operations Manager", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80" },
];

export default function About() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-gradient-to-br from-steel-900 to-steel-800 py-20">
        <div className="container text-center">
          <Badge className="bg-primary/20 text-primary border-primary/30 mb-4">About Us</Badge>
          <h1 className="font-heading text-4xl md:text-5xl font-bold text-white mb-4">
            Kenya's Most Trusted Roofing Specialists
          </h1>
          <p className="text-white/70 max-w-2xl mx-auto">
            For over 18 years, SteelCrest Mabati has been supplying premium roofing solutions to homes, businesses, and institutions across Kenya.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="section-py bg-background">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <FadeUp>
              <Badge variant="outline" className="mb-4 text-primary border-primary/30">Our Story</Badge>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6">
                Built on a Foundation of Quality and Trust
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  SteelCrest Mabati was founded in 2006 by a team of roofing professionals who saw a gap in the Kenyan market for a supplier that combined premium product quality with exceptional customer service.
                </p>
                <p>
                  Starting with a single warehouse in Industrial Area, Nairobi, we have grown to become one of Kenya's largest roofing suppliers, with distribution networks spanning all 47 counties and a team of over 120 dedicated professionals.
                </p>
                <p>
                  Today, we supply and install roofing solutions for residential homes, commercial buildings, industrial facilities, and government institutions — always with the same commitment to quality and service that defined us from day one.
                </p>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { value: "2006", label: "Founded" },
                  { value: "120+", label: "Team Members" },
                  { value: "47", label: "Counties Served" },
                  { value: "15,000+", label: "Happy Customers" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-muted/50 rounded-xl p-4">
                    <div className="font-heading text-2xl font-bold text-primary">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </FadeUp>
            <FadeUp delay={0.2}>
              <img
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=700&q=80"
                alt="SteelCrest Mabati facility"
                className="rounded-2xl shadow-2xl w-full object-cover h-[500px]"
              />
            </FadeUp>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-py bg-muted/30">
        <div className="container">
          <FadeUp>
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4 text-primary border-primary/30">Our Values</Badge>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">What We Stand For</h2>
            </div>
          </FadeUp>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <FadeUp key={v.title} delay={i * 0.1}>
                <div className="bg-card border border-border rounded-2xl p-6 hover-lift text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <v.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section-py bg-background">
        <div className="container">
          <FadeUp>
            <div className="text-center mb-12">
              <Badge variant="outline" className="mb-4 text-primary border-primary/30">Our Team</Badge>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Meet the Leadership</h2>
            </div>
          </FadeUp>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <FadeUp key={member.name} delay={i * 0.1}>
                <div className="text-center">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden mx-auto mb-3 bg-steel-100 dark:bg-steel-800">
                    <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                  </div>
                  <h4 className="font-semibold text-foreground text-sm">{member.name}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">{member.title}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Certifications */}
      <section className="section-py bg-muted/30">
        <div className="container">
          <FadeUp>
            <div className="text-center mb-10">
              <h2 className="font-heading text-3xl font-bold text-foreground mb-3">Certifications & Standards</h2>
              <p className="text-muted-foreground">All our products and processes meet the highest industry standards.</p>
            </div>
          </FadeUp>
          <FadeUp delay={0.1}>
            <div className="flex flex-wrap justify-center gap-4">
              {["Kenya Bureau of Standards (KEBS)", "ISO 9001:2015 Certified", "EPZA Registered", "NCA Approved Contractor", "Kenya Revenue Authority Compliant"].map((cert) => (
                <div key={cert} className="flex items-center gap-2 bg-card border border-border rounded-full px-5 py-2.5 text-sm font-medium text-foreground">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  {cert}
                </div>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* CTA */}
      <section className="section-py bg-background">
        <div className="container text-center">
          <FadeUp>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
              Ready to Work With Us?
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">
              Join thousands of satisfied customers who trust SteelCrest for their roofing needs.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/quote"><Button size="lg">Get a Free Quote <ArrowRight className="ml-2 w-4 h-4" /></Button></Link>
              <Link href="/contact"><Button size="lg" variant="outline">Contact Us</Button></Link>
            </div>
          </FadeUp>
        </div>
      </section>
    </PublicLayout>
  );
}
