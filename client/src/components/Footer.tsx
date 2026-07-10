import { Link } from "wouter";
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter, Youtube, ArrowRight } from "lucide-react";

const footerLinks = {
  products: [
    { label: "Box Profile", href: "/products?category=box-profile" },
    { label: "Corrugated", href: "/products?category=corrugated" },
    { label: "Tile Profile", href: "/products?category=tile-profile" },
    { label: "Colour Coated", href: "/products?category=colour-coated" },
    { label: "Aluminium Roofing", href: "/products?category=aluminium-roofing" },
    { label: "Accessories", href: "/products?category=accessories" },
  ],
  company: [
    { label: "About Us", href: "/about" },
    { label: "Our Services", href: "/services" },
    { label: "Projects Gallery", href: "/projects" },
    { label: "Blog & News", href: "/blog" },
    { label: "Contact Us", href: "/contact" },
  ],
  services: [
    { label: "Supply & Delivery", href: "/services#supply-delivery" },
    { label: "Professional Installation", href: "/services#installation" },
    { label: "Roofing Consultation", href: "/services#consultation" },
    { label: "Measurements & Estimation", href: "/services#measurements" },
    { label: "Maintenance & Repairs", href: "/services#maintenance" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-steel-900 text-steel-200">
      {/* CTA Band */}
      <div className="bg-primary">
        <div className="container py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-heading text-2xl font-bold text-white">Ready to Start Your Roofing Project?</h3>
            <p className="text-white/80 mt-1 text-sm">Get a free quote from Kenya's most trusted roofing specialists.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/quote">
              <button className="flex items-center gap-2 bg-white text-primary font-semibold px-6 py-3 rounded-lg hover:bg-white/90 transition-colors text-sm">
                Get Free Quote <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <a href="tel:+254700123456" className="flex items-center gap-2 border border-white/30 text-white font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition-colors text-sm">
              <Phone className="w-4 h-4" /> Call Us
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5">
                  <path d="M4 20 L16 8 L28 20 L28 28 L4 28 Z" fill="white" opacity="0.9" />
                  <path d="M4 20 L16 8 L28 20" stroke="white" strokeWidth="2" fill="none" />
                  <rect x="12" y="20" width="8" height="8" fill="white" opacity="0.7" />
                </svg>
              </div>
              <div>
                <div className="font-heading font-bold text-white text-lg leading-tight">SteelCrest Mabati</div>
                <div className="text-[10px] text-steel-400 tracking-widest uppercase">Premium Roofing Solutions</div>
              </div>
            </div>
            <p className="text-steel-400 text-sm leading-relaxed max-w-xs">
              Kenya's premier supplier of high-quality mabati roofing sheets, accessories, and professional installation services since 2006.
            </p>
            <div className="mt-6 space-y-2.5">
              <a href="tel:+254700123456" className="flex items-center gap-3 text-sm text-steel-300 hover:text-white transition-colors">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                +254 700 123 456
              </a>
              <a href="mailto:info@steelcrestmabati.co.ke" className="flex items-center gap-3 text-sm text-steel-300 hover:text-white transition-colors">
                <Mail className="w-4 h-4 text-primary flex-shrink-0" />
                info@steelcrestmabati.co.ke
              </a>
              <div className="flex items-start gap-3 text-sm text-steel-300">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                Industrial Area, Nairobi, Kenya
              </div>
            </div>
            {/* Social */}
            <div className="flex gap-3 mt-6">
              {[
                { icon: Facebook, href: "https://facebook.com/steelcrestmabati", label: "Facebook" },
                { icon: Instagram, href: "https://instagram.com/steelcrestmabati", label: "Instagram" },
                { icon: Twitter, href: "https://twitter.com/steelcrestmabati", label: "Twitter" },
                { icon: Youtube, href: "#", label: "YouTube" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-steel-800 flex items-center justify-center text-steel-400 hover:bg-primary hover:text-white transition-all"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Products */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4 uppercase tracking-wider">Products</h4>
            <ul className="space-y-2.5">
              {footerLinks.products.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-steel-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4 uppercase tracking-wider">Company</h4>
            <ul className="space-y-2.5">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-steel-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4 uppercase tracking-wider">Services</h4>
            <ul className="space-y-2.5">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-steel-400 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-steel-800">
        <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-steel-500">
          <span>© {new Date().getFullYear()} SteelCrest Mabati Ltd. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/sitemap.xml" className="hover:text-steel-300 transition-colors">Sitemap</Link>
            <span>|</span>
            <span>Nairobi, Kenya</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
