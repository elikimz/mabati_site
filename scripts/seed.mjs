import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(conn);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// ─── Categories ───────────────────────────────────────────────────────────────
await conn.execute(`DELETE FROM product_categories`);
const categories = [
  { name: "Box Profile", slug: "box-profile", description: "Strong, modern box-profile sheets ideal for industrial and residential roofing.", sortOrder: 1 },
  { name: "Corrugated", slug: "corrugated", description: "Classic corrugated iron sheets — durable, lightweight, and cost-effective.", sortOrder: 2 },
  { name: "Tile Profile", slug: "tile-profile", description: "Elegant tile-profile sheets that replicate the look of clay tiles at a fraction of the cost.", sortOrder: 3 },
  { name: "Colour Coated", slug: "colour-coated", description: "Pre-painted colour-coated sheets offering superior aesthetics and corrosion resistance.", sortOrder: 4 },
  { name: "Aluminium Roofing", slug: "aluminium-roofing", description: "Lightweight, rust-free aluminium sheets perfect for coastal and humid environments.", sortOrder: 5 },
  { name: "Accessories", slug: "accessories", description: "Ridge caps, flashings, gutters, and fixings to complete your roofing project.", sortOrder: 6 },
];
for (const cat of categories) {
  await conn.execute(
    `INSERT INTO product_categories (name, slug, description, sortOrder) VALUES (?, ?, ?, ?)`,
    [cat.name, cat.slug, cat.description, cat.sortOrder]
  );
}
console.log("✓ Categories seeded");

// ─── Products ─────────────────────────────────────────────────────────────────
await conn.execute(`DELETE FROM products`);
const [catRows] = await conn.execute(`SELECT id, slug FROM product_categories`);
const catMap = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));

const products = [
  {
    categoryId: catMap["box-profile"],
    name: "SteelCrest Box Profile 30",
    slug: "steelcrest-box-profile-30",
    shortDescription: "Heavy-duty box profile sheets with 30 mm rib height for superior strength and water drainage.",
    description: "The SteelCrest Box Profile 30 is engineered for demanding commercial and residential applications. Its deep 30 mm rib profile provides exceptional structural rigidity, allowing longer spans between purlins and reducing material costs. The Zincalume® substrate ensures outstanding corrosion resistance, while the PVDF colour coating maintains its vibrancy for decades.",
    specs: JSON.stringify({ gauge: "0.47 mm", thickness: "0.47 mm BMT", width: "762 mm effective", length: "Custom cut up to 12 m", material: "Zincalume® AZ150", coatWeight: "150 g/m²", warranty: "25 years" }),
    availableColors: JSON.stringify(["Charcoal", "Slate Grey", "Brick Red", "Forest Green", "Cream White", "Cobalt Blue"]),
    availableGauges: JSON.stringify(["0.40 mm", "0.47 mm", "0.55 mm"]),
    availableSizes: JSON.stringify(["2.4 m", "3.0 m", "3.6 m", "4.2 m", "4.8 m", "6.0 m", "Custom"]),
    pricePerSheet: 1850,
    pricePerMetre: 620,
    currency: "KES",
    features: JSON.stringify(["Deep 30 mm rib for maximum strength", "PVDF colour coating — UV resistant", "Zincalume® substrate — 25-year warranty", "Custom cut lengths available", "Pre-drilled fixing holes optional"]),
    benefits: JSON.stringify(["Reduced purlin spacing saves cost", "Lightweight — easy installation", "Excellent water runoff performance", "Low maintenance over lifetime"]),
    isFeatured: true,
    isActive: true,
    inStock: true,
    metaTitle: "Box Profile 30 Roofing Sheets | SteelCrest Mabati",
    metaDescription: "Buy SteelCrest Box Profile 30 mabati sheets in Kenya. 25-year warranty, custom lengths, multiple colours. Fast delivery nationwide.",
  },
  {
    categoryId: catMap["corrugated"],
    name: "SteelCrest Corrugated Classic",
    slug: "steelcrest-corrugated-classic",
    shortDescription: "Time-tested corrugated sheets offering reliable protection at an excellent price point.",
    description: "The SteelCrest Corrugated Classic combines the proven reliability of traditional corrugated iron with modern coating technology. Available in a range of gauges and colours, these sheets are the go-to choice for budget-conscious builders who refuse to compromise on quality.",
    specs: JSON.stringify({ gauge: "0.40 mm", thickness: "0.40 mm BMT", width: "762 mm effective", length: "Custom cut up to 10 m", material: "Galvanised Steel G300", coatWeight: "120 g/m²", warranty: "15 years" }),
    availableColors: JSON.stringify(["Galvanised", "Brick Red", "Forest Green", "Charcoal", "Cream White"]),
    availableGauges: JSON.stringify(["0.30 mm", "0.40 mm", "0.47 mm"]),
    availableSizes: JSON.stringify(["2.4 m", "3.0 m", "3.6 m", "4.2 m", "6.0 m", "Custom"]),
    pricePerSheet: 1250,
    pricePerMetre: 420,
    currency: "KES",
    features: JSON.stringify(["Classic corrugated profile", "Hot-dip galvanised coating", "Lightweight and easy to handle", "Suitable for all roof pitches above 5°"]),
    benefits: JSON.stringify(["Most affordable roofing option", "Widely available spare parts", "Proven 50+ year track record"]),
    isFeatured: true,
    isActive: true,
    inStock: true,
    metaTitle: "Corrugated Mabati Sheets | SteelCrest Classic",
    metaDescription: "Quality corrugated mabati sheets in Kenya. Multiple gauges and colours. Competitive pricing with fast delivery.",
  },
  {
    categoryId: catMap["tile-profile"],
    name: "SteelCrest Roman Tile",
    slug: "steelcrest-roman-tile",
    shortDescription: "Sophisticated Roman tile profile — the elegance of clay tiles with the durability of steel.",
    description: "The SteelCrest Roman Tile profile brings architectural elegance to modern construction. Engineered to replicate the graceful curves of traditional Roman clay tiles, these sheets deliver premium aesthetics at a fraction of the weight and cost. The interlocking side lap ensures a watertight seal even in heavy tropical downpours.",
    specs: JSON.stringify({ gauge: "0.47 mm", thickness: "0.47 mm BMT", width: "1000 mm effective", length: "Custom cut up to 8 m", material: "Zincalume® AZ150", coatWeight: "150 g/m²", warranty: "25 years" }),
    availableColors: JSON.stringify(["Terracotta", "Charcoal", "Slate Grey", "Cream White", "Brick Red", "Sage Green"]),
    availableGauges: JSON.stringify(["0.40 mm", "0.47 mm"]),
    availableSizes: JSON.stringify(["2.4 m", "3.0 m", "3.6 m", "4.8 m", "Custom"]),
    pricePerSheet: 2400,
    pricePerMetre: 800,
    currency: "KES",
    features: JSON.stringify(["Authentic Roman tile aesthetic", "Interlocking side lap — watertight", "Wider effective coverage — fewer sheets", "PVDF colour coating — fade resistant"]),
    benefits: JSON.stringify(["Increases property value", "Lighter than clay tiles — saves on structure", "Faster installation than individual tiles"]),
    isFeatured: true,
    isActive: true,
    inStock: true,
    metaTitle: "Roman Tile Profile Mabati | SteelCrest Kenya",
    metaDescription: "Premium Roman tile profile roofing sheets in Kenya. Elegant design, 25-year warranty. Order online or visit our showroom.",
  },
  {
    categoryId: catMap["colour-coated"],
    name: "SteelCrest ColorMax Premium",
    slug: "steelcrest-colormax-premium",
    shortDescription: "PVDF-coated premium colour sheets with exceptional fade and chalk resistance.",
    description: "SteelCrest ColorMax Premium uses a 4-coat PVDF paint system that delivers unmatched colour retention and surface durability. Tested to withstand Kenya's intense UV radiation, these sheets look as vibrant after 20 years as on the day of installation.",
    specs: JSON.stringify({ gauge: "0.47 mm", thickness: "0.47 mm BMT", width: "762 mm effective", length: "Custom cut up to 12 m", material: "Zincalume® AZ150 + PVDF", coatWeight: "150 g/m²", warranty: "30 years colour, 25 years structural" }),
    availableColors: JSON.stringify(["Deep Ocean Blue", "Midnight Black", "Pearl White", "Copper Bronze", "Olive Green", "Burgundy Red", "Sandstone"]),
    availableGauges: JSON.stringify(["0.47 mm", "0.55 mm"]),
    availableSizes: JSON.stringify(["2.4 m", "3.0 m", "3.6 m", "4.8 m", "6.0 m", "Custom"]),
    pricePerSheet: 2200,
    pricePerMetre: 730,
    currency: "KES",
    features: JSON.stringify(["4-coat PVDF paint system", "30-year colour warranty", "Anti-fingerprint top coat", "Scratch-resistant surface"]),
    benefits: JSON.stringify(["Maintains kerb appeal for decades", "Reduces repainting costs to zero", "Available in 7 designer colours"]),
    isFeatured: true,
    isActive: true,
    inStock: true,
    metaTitle: "PVDF Colour Coated Mabati | SteelCrest ColorMax",
    metaDescription: "Premium PVDF colour-coated roofing sheets with 30-year colour warranty. 7 designer colours available. Kenya-wide delivery.",
  },
  {
    categoryId: catMap["aluminium-roofing"],
    name: "SteelCrest Aluminium Box Profile",
    slug: "steelcrest-aluminium-box-profile",
    shortDescription: "100% rust-free aluminium roofing — ideal for coastal and high-humidity environments.",
    description: "Where steel fears to tread, SteelCrest Aluminium thrives. Our aluminium box profile sheets are completely rust-free, making them the definitive choice for coastal properties, swimming pool enclosures, and any structure in a high-humidity environment. At just 2.7 kg/m², they are significantly lighter than steel alternatives.",
    specs: JSON.stringify({ gauge: "0.70 mm", thickness: "0.70 mm", width: "762 mm effective", length: "Custom cut up to 10 m", material: "3003 H14 Aluminium Alloy", coatWeight: "N/A — natural mill finish or anodised", warranty: "40 years" }),
    availableColors: JSON.stringify(["Mill Finish (Natural)", "Anodised Silver", "Anodised Bronze", "Powder Coated White", "Powder Coated Charcoal"]),
    availableGauges: JSON.stringify(["0.55 mm", "0.70 mm", "0.90 mm"]),
    availableSizes: JSON.stringify(["2.4 m", "3.0 m", "3.6 m", "4.8 m", "6.0 m", "Custom"]),
    pricePerSheet: 3800,
    pricePerMetre: 1280,
    currency: "KES",
    features: JSON.stringify(["100% rust and corrosion free", "40-year structural warranty", "Lightweight — 2.7 kg/m²", "Recyclable — eco-friendly choice"]),
    benefits: JSON.stringify(["Zero maintenance in coastal environments", "Lifetime investment — never rusts", "Reduces structural load"]),
    isFeatured: false,
    isActive: true,
    inStock: true,
    metaTitle: "Aluminium Roofing Sheets Kenya | SteelCrest",
    metaDescription: "100% rust-free aluminium roofing sheets. Perfect for coastal areas. 40-year warranty. Available in multiple finishes.",
  },
  {
    categoryId: catMap["accessories"],
    name: "SteelCrest Ridge Cap Set",
    slug: "steelcrest-ridge-cap-set",
    shortDescription: "Matching ridge caps for a clean, professional finish at the roof apex.",
    description: "Complete your roofing project with SteelCrest Ridge Caps, precision-formed to match our roofing sheet profiles. Available in all standard colours to ensure a seamless, coordinated finish.",
    specs: JSON.stringify({ length: "2.4 m per piece", material: "Matching steel or aluminium", warranty: "Matches roofing sheet warranty" }),
    availableColors: JSON.stringify(["Charcoal", "Slate Grey", "Brick Red", "Forest Green", "Cream White", "Terracotta"]),
    availableGauges: JSON.stringify(["Standard"]),
    availableSizes: JSON.stringify(["2.4 m"]),
    pricePerSheet: 650,
    pricePerMetre: 270,
    currency: "KES",
    features: JSON.stringify(["Precision-formed to match sheet profiles", "Available in all standard colours", "Pre-drilled fixing holes"]),
    benefits: JSON.stringify(["Professional finish", "Prevents water ingress at apex", "Easy installation"]),
    isFeatured: false,
    isActive: true,
    inStock: true,
    metaTitle: "Roofing Ridge Caps | SteelCrest Accessories",
    metaDescription: "Matching ridge caps for SteelCrest roofing sheets. All profiles and colours available. Order with your roofing sheets.",
  },
];

for (const p of products) {
  await conn.execute(
    `INSERT INTO products (categoryId, name, slug, shortDescription, description, specs, availableColors, availableGauges, availableSizes, pricePerSheet, pricePerMetre, currency, features, benefits, isFeatured, isActive, inStock, metaTitle, metaDescription) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [p.categoryId, p.name, p.slug, p.shortDescription, p.description, p.specs, p.availableColors, p.availableGauges, p.availableSizes, p.pricePerSheet, p.pricePerMetre, p.currency, p.features, p.benefits, p.isFeatured ? 1 : 0, p.isActive ? 1 : 0, p.inStock ? 1 : 0, p.metaTitle, p.metaDescription]
  );
}
console.log("✓ Products seeded");

// ─── Services ─────────────────────────────────────────────────────────────────
await conn.execute(`DELETE FROM services`);
const services = [
  { name: "Supply & Delivery", slug: "supply-delivery", shortDescription: "Nationwide delivery of roofing materials direct to your site.", description: "We supply and deliver roofing sheets, accessories, and all related materials to any location across Kenya. Our fleet of dedicated delivery vehicles ensures your order arrives on time, in perfect condition, and ready for installation.", icon: "Truck", features: JSON.stringify(["Same-day dispatch for in-stock items", "Nationwide delivery network", "Bulk order discounts", "Real-time order tracking"]), isFeatured: true, sortOrder: 1 },
  { name: "Professional Installation", slug: "installation", shortDescription: "Expert roofing installation by our certified teams.", description: "Our team of certified roofing specialists handles every aspect of installation — from structural assessment and material estimation through to final waterproofing and clean-up. We guarantee a leak-free roof backed by our 2-year workmanship warranty.", icon: "HardHat", features: JSON.stringify(["Free site assessment", "Certified installation teams", "2-year workmanship warranty", "Full clean-up on completion"]), isFeatured: true, sortOrder: 2 },
  { name: "Roofing Consultation", slug: "consultation", shortDescription: "Expert advice to help you choose the right roofing solution.", description: "Not sure which roofing product is right for your project? Our experienced consultants will assess your requirements, budget, and aesthetic preferences to recommend the optimal solution. Consultations are free and available in-person or via video call.", icon: "MessageSquare", features: JSON.stringify(["Free consultation — no obligation", "Material quantity estimation", "Budget planning assistance", "In-person or virtual options"]), isFeatured: true, sortOrder: 3 },
  { name: "Measurements & Estimation", slug: "measurements", shortDescription: "Precise measurements and accurate material estimates for your project.", description: "Accurate measurements are the foundation of a successful roofing project. Our measurement team will visit your site, take precise dimensions, and provide a detailed material list and cost estimate — free of charge for projects above a minimum size.", icon: "Ruler", features: JSON.stringify(["Free site measurements", "Detailed material list", "Accurate cost estimation", "CAD drawings available"]), isFeatured: false, sortOrder: 4 },
  { name: "Maintenance & Repairs", slug: "maintenance", shortDescription: "Keep your roof in peak condition with our maintenance service.", description: "Extend the life of your roof with SteelCrest's professional maintenance service. From minor repairs and re-sealing to full roof inspections and preventive maintenance programmes, our team keeps your roof performing at its best.", icon: "Wrench", features: JSON.stringify(["Annual inspection programmes", "Emergency repair service", "Re-sealing and waterproofing", "Gutter cleaning and repair"]), isFeatured: false, sortOrder: 5 },
  { name: "Custom Fabrication", slug: "custom-fabrication", shortDescription: "Bespoke roofing components fabricated to your exact specifications.", description: "For projects with unique architectural requirements, our fabrication facility can produce custom flashings, gutters, ridge caps, and special profiles to your exact specifications. Minimum order quantities apply.", icon: "Settings", features: JSON.stringify(["Custom profiles and flashings", "Precision CNC forming", "Any colour available", "Technical drawing support"]), isFeatured: false, sortOrder: 6 },
];
for (const s of services) {
  await conn.execute(
    `INSERT INTO services (name, slug, shortDescription, description, icon, features, isFeatured, isActive, sortOrder) VALUES (?,?,?,?,?,?,?,1,?)`,
    [s.name, s.slug, s.shortDescription, s.description, s.icon, s.features, s.isFeatured ? 1 : 0, s.sortOrder]
  );
}
console.log("✓ Services seeded");

// ─── Blog Posts ───────────────────────────────────────────────────────────────
await conn.execute(`DELETE FROM blog_posts`);
const posts = [
  {
    title: "How to Choose the Right Gauge for Your Roofing Project",
    slug: "how-to-choose-right-gauge-roofing",
    excerpt: "Gauge selection is one of the most critical decisions in any roofing project. Get it wrong and you risk structural failure; get it right and your roof will last decades.",
    content: `## Understanding Roofing Sheet Gauge\n\nWhen clients ask us about gauge selection, we always start with the same question: what is the purpose of the building? A domestic residence has very different requirements from a commercial warehouse or a coastal holiday home.\n\n### What Does Gauge Mean?\n\nIn roofing, gauge refers to the Base Metal Thickness (BMT) of the steel sheet before any coating is applied. Common gauges in Kenya range from 0.30 mm for light-duty applications to 0.55 mm for heavy commercial use.\n\n### Gauge Recommendations by Application\n\n| Application | Recommended Gauge | Reason |\n|---|---|---|\n| Residential (low pitch) | 0.40–0.47 mm | Good balance of cost and performance |\n| Residential (steep pitch) | 0.40 mm | Less structural load required |\n| Commercial / Industrial | 0.47–0.55 mm | Long spans, heavy loads |\n| Coastal environments | 0.47 mm+ aluminium | Corrosion resistance critical |\n\n### The Cost vs. Longevity Trade-off\n\nChoosing a thicker gauge adds perhaps 15–20% to your material cost but can double the lifespan of your roof. Over a 30-year period, the thicker gauge is almost always the more economical choice when total cost of ownership is considered.\n\n### Our Recommendation\n\nFor most Kenyan residential projects, we recommend 0.47 mm BMT as the sweet spot between cost and performance. For coastal areas, always go aluminium regardless of gauge.`,
    category: "Buying Guide",
    tags: JSON.stringify(["gauge", "buying guide", "technical", "mabati"]),
    status: "published",
    isFeatured: true,
    authorName: "James Mwangi",
    metaTitle: "How to Choose Roofing Sheet Gauge | SteelCrest Guide",
    metaDescription: "Expert guide on choosing the right mabati gauge for your project. Residential, commercial, and coastal recommendations from SteelCrest.",
    publishedAt: new Date("2024-11-15"),
  },
  {
    title: "Box Profile vs Corrugated: Which is Right for You?",
    slug: "box-profile-vs-corrugated",
    excerpt: "Two of Kenya's most popular roofing profiles go head-to-head. We break down the differences so you can make an informed decision.",
    content: `## The Great Roofing Debate\n\nBox profile and corrugated sheets each have passionate advocates. Both are excellent products — the right choice depends entirely on your specific project requirements.\n\n### Visual Comparison\n\n**Corrugated** sheets feature the classic wave pattern that has been used in Kenya for over 60 years. They have a timeless, familiar appearance that suits traditional architecture.\n\n**Box Profile** sheets have a modern, angular aesthetic with flat pans and raised ribs. They suit contemporary architecture and industrial buildings particularly well.\n\n### Structural Performance\n\nBox profile sheets generally outperform corrugated in structural terms. The deep, square ribs provide greater section modulus, allowing longer spans between purlins. This can reduce the number of purlins required, partially offsetting the higher sheet cost.\n\n### Cost Comparison\n\nCorrugated sheets are typically 20–30% cheaper than equivalent box profile sheets. For large projects, this difference is significant. However, the purlin savings with box profile can narrow the gap considerably.\n\n### Our Verdict\n\nChoose **corrugated** if: budget is the primary concern, the building is traditional in style, or spans are short.\n\nChoose **box profile** if: the building is modern or industrial, spans exceed 1.5 m, or you want a premium appearance.`,
    category: "Product Comparison",
    tags: JSON.stringify(["box profile", "corrugated", "comparison", "buying guide"]),
    status: "published",
    isFeatured: true,
    authorName: "Sarah Kamau",
    metaTitle: "Box Profile vs Corrugated Mabati | SteelCrest Comparison",
    metaDescription: "Comprehensive comparison of box profile and corrugated roofing sheets. Which is better for your project? Expert analysis from SteelCrest.",
    publishedAt: new Date("2024-12-03"),
  },
  {
    title: "5 Signs Your Roof Needs Immediate Attention",
    slug: "5-signs-roof-needs-attention",
    excerpt: "Ignoring early warning signs of roof damage can turn a minor repair into a major replacement. Here are the five signs you should never ignore.",
    content: `## Don't Wait Until It's Too Late\n\nA roof in distress rarely announces itself dramatically. More often, it sends subtle signals that are easy to dismiss — until the rainy season arrives and the ceiling starts dripping.\n\n### Sign 1: Visible Rust Streaks\n\nOrange or brown streaks running down your walls or fascia boards indicate that your roofing sheets are beginning to corrode. This is most common in coastal areas or where the protective coating has been damaged by foot traffic or falling branches.\n\n### Sign 2: Loose or Missing Fixings\n\nRoofing screws and nails work loose over time due to thermal expansion and contraction. Loose fixings allow sheets to lift in high winds, creating gaps where water can enter.\n\n### Sign 3: Sagging Sections\n\nAny visible sagging in the roofline indicates structural issues — either with the purlins, the rafters, or the sheets themselves. This requires immediate professional assessment.\n\n### Sign 4: Daylight Through the Roof\n\nIf you can see daylight through your roof from inside the attic, you have gaps that will allow both water and pests to enter. This is often caused by corrosion holes or lifted sheets.\n\n### Sign 5: Increased Energy Bills\n\nA deteriorating roof loses its insulating properties. If your cooling or heating costs have increased without explanation, your roof may be the culprit.\n\n### What to Do\n\nIf you notice any of these signs, contact us for a free roof inspection. Early intervention is always cheaper than emergency replacement.`,
    category: "Maintenance",
    tags: JSON.stringify(["maintenance", "repair", "roof inspection", "tips"]),
    status: "published",
    isFeatured: false,
    authorName: "Peter Ochieng",
    metaTitle: "5 Signs Your Roof Needs Repair | SteelCrest Mabati",
    metaDescription: "Learn the 5 warning signs that your roof needs immediate attention. Expert advice from SteelCrest Mabati Kenya.",
    publishedAt: new Date("2025-01-20"),
  },
  {
    title: "The Complete Guide to Roofing Colours in Kenya",
    slug: "complete-guide-roofing-colours-kenya",
    excerpt: "Colour choice is more than aesthetics — it affects heat absorption, energy efficiency, and property value. Here's everything you need to know.",
    content: `## Colour: More Than Meets the Eye\n\nWhen clients visit our showroom, they often spend more time choosing colour than any other specification. That's understandable — the colour of your roof is one of the most visible features of your property. But colour choice also has practical implications that go beyond aesthetics.\n\n### Heat Absorption and Energy Efficiency\n\nDark colours absorb more solar radiation than light colours. In Kenya's climate, this can make a significant difference to indoor temperatures. A charcoal or dark grey roof can raise attic temperatures by 10–15°C compared to a white or cream roof.\n\nFor buildings without ceiling insulation, lighter colours are strongly recommended. For buildings with good insulation, the colour effect is largely neutralised.\n\n### Popular Colours in Kenya\n\n**Charcoal / Dark Grey** — The most popular choice for modern homes. Sophisticated, hides dirt well, suits contemporary architecture.\n\n**Brick Red / Terracotta** — Traditional and warm. Suits older architectural styles and blends well with red brick walls.\n\n**Forest / Olive Green** — Popular in rural areas and eco-conscious developments. Blends with natural surroundings.\n\n**Cream / Off-White** — Best for energy efficiency. Reflects maximum solar radiation.\n\n### Colour Longevity\n\nNot all colours age equally. Our PVDF-coated sheets carry a 30-year colour warranty, but even standard polyester coatings should maintain acceptable colour for 10–15 years in Kenyan conditions.\n\n### Our Recommendation\n\nChoose a colour you love — but if energy efficiency is a priority, lean towards lighter shades. And always choose PVDF coating for the longest colour life.`,
    category: "Design Guide",
    tags: JSON.stringify(["colours", "design", "energy efficiency", "buying guide"]),
    status: "published",
    isFeatured: false,
    authorName: "Grace Wanjiku",
    metaTitle: "Roofing Colour Guide Kenya | SteelCrest Mabati",
    metaDescription: "Complete guide to choosing roofing colours in Kenya. Heat absorption, energy efficiency, and popular colour trends from SteelCrest.",
    publishedAt: new Date("2025-02-10"),
  },
];
for (const p of posts) {
  await conn.execute(
    `INSERT INTO blog_posts (title, slug, excerpt, content, category, tags, status, isFeatured, authorName, metaTitle, metaDescription, publishedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [p.title, p.slug, p.excerpt, p.content, p.category, p.tags, p.status, p.isFeatured ? 1 : 0, p.authorName, p.metaTitle, p.metaDescription, p.publishedAt]
  );
}
console.log("✓ Blog posts seeded");

// ─── Gallery ──────────────────────────────────────────────────────────────────
await conn.execute(`DELETE FROM gallery_items`);
const gallery = [
  { title: "Westlands Commercial Complex", description: "Full box profile re-roofing of a 4-storey commercial building in Westlands, Nairobi. 2,400 m² of SteelCrest Box Profile 30 in Charcoal.", category: "Commercial", location: "Westlands, Nairobi", completedAt: "March 2024", isFeatured: true, imageUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800" },
  { title: "Karen Residential Estate", description: "New roofing installation for 24-unit residential estate. Roman Tile profile in Terracotta — a perfect complement to the estate's Mediterranean architecture.", category: "Residential", location: "Karen, Nairobi", completedAt: "January 2024", isFeatured: true, imageUrl: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800" },
  { title: "Mombasa Coastal Villa", description: "Aluminium roofing installation for a luxury beachfront villa. Full aluminium specification to withstand the harsh coastal salt-air environment.", category: "Residential", location: "Nyali, Mombasa", completedAt: "November 2023", isFeatured: true, imageUrl: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800" },
  { title: "Eldoret Industrial Warehouse", description: "Heavy-duty box profile roofing for a 5,000 m² industrial warehouse. 0.55 mm gauge for maximum span and load capacity.", category: "Industrial", location: "Eldoret", completedAt: "August 2023", isFeatured: false, imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800" },
  { title: "Kisumu School Block", description: "Corrugated roofing replacement for a primary school classroom block. Colour-coated in Forest Green to match the school's existing buildings.", category: "Institutional", location: "Kisumu", completedAt: "June 2023", isFeatured: false, imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800" },
  { title: "Thika Road Showroom", description: "Tile profile roofing for a new automotive showroom. The elegant profile enhances the building's premium brand positioning.", category: "Commercial", location: "Thika Road, Nairobi", completedAt: "April 2023", isFeatured: false, imageUrl: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800" },
];
for (const g of gallery) {
  await conn.execute(
    `INSERT INTO gallery_items (title, description, imageUrl, category, location, completedAt, isFeatured, isActive) VALUES (?,?,?,?,?,?,?,1)`,
    [g.title, g.description, g.imageUrl, g.category, g.location, g.completedAt, g.isFeatured ? 1 : 0]
  );
}
console.log("✓ Gallery seeded");

// ─── Testimonials ─────────────────────────────────────────────────────────────
await conn.execute(`DELETE FROM testimonials`);
const testimonials = [
  { customerName: "David Kariuki", customerTitle: "Property Developer", location: "Nairobi", content: "SteelCrest delivered on every promise — quality materials, professional installation, and on-time delivery. Our 48-unit development was completed without a single roofing issue. I won't use anyone else.", rating: 5, isApproved: true, isFeatured: true },
  { customerName: "Amina Hassan", customerTitle: "Homeowner", location: "Mombasa", content: "Living near the coast, I was always worried about rust. SteelCrest recommended their aluminium range and it has been absolutely perfect for 3 years now. Zero maintenance, zero rust. Highly recommended.", rating: 5, isApproved: true, isFeatured: true },
  { customerName: "Robert Odhiambo", customerTitle: "Construction Manager", location: "Kisumu", content: "The technical support from SteelCrest is exceptional. Their team helped us specify the right products for a challenging industrial project and were on-site throughout installation. First-class service.", rating: 5, isApproved: true, isFeatured: true },
  { customerName: "Grace Muthoni", customerTitle: "Architect", location: "Nairobi", content: "As an architect, I specify SteelCrest products on every project where the client wants premium roofing. The tile profile range in particular is stunning — clients always comment on how good it looks.", rating: 5, isApproved: true, isFeatured: true },
  { customerName: "Samuel Kipchoge", customerTitle: "School Principal", location: "Eldoret", content: "We replaced the roofing on our entire school campus with SteelCrest corrugated sheets. The price was competitive, the quality is excellent, and the installation team was professional and tidy.", rating: 4, isApproved: true, isFeatured: false },
];
for (const t of testimonials) {
  await conn.execute(
    `INSERT INTO testimonials (customerName, customerTitle, location, content, rating, isApproved, isFeatured) VALUES (?,?,?,?,?,?,?)`,
    [t.customerName, t.customerTitle, t.location, t.content, t.rating, t.isApproved ? 1 : 0, t.isFeatured ? 1 : 0]
  );
}
console.log("✓ Testimonials seeded");

// ─── Site Settings ────────────────────────────────────────────────────────────
await conn.execute(`DELETE FROM site_settings`);
const settings = [
  { key: "company_name", value: "SteelCrest Mabati Ltd", label: "Company Name", group: "general" },
  { key: "company_tagline", value: "Premium Roofing Solutions for Every Project", label: "Tagline", group: "general" },
  { key: "company_email", value: "info@steelcrestmabati.co.ke", label: "Email", group: "contact" },
  { key: "company_phone", value: "+254 700 123 456", label: "Phone", group: "contact" },
  { key: "company_phone_2", value: "+254 733 456 789", label: "Phone 2", group: "contact" },
  { key: "company_address", value: "Industrial Area, Nairobi, Kenya", label: "Address", group: "contact" },
  { key: "company_hours", value: "Mon–Fri: 7:30 AM – 5:30 PM | Sat: 8:00 AM – 2:00 PM", label: "Business Hours", group: "contact" },
  { key: "whatsapp_number", value: "+254700123456", label: "WhatsApp Number", group: "contact" },
  { key: "facebook_url", value: "https://facebook.com/steelcrestmabati", label: "Facebook URL", group: "social" },
  { key: "instagram_url", value: "https://instagram.com/steelcrestmabati", label: "Instagram URL", group: "social" },
  { key: "twitter_url", value: "https://twitter.com/steelcrestmabati", label: "Twitter/X URL", group: "social" },
  { key: "youtube_url", value: "", label: "YouTube URL", group: "social" },
  { key: "google_maps_embed", value: "https://maps.google.com/maps?q=Industrial+Area+Nairobi&output=embed", label: "Google Maps Embed URL", group: "contact" },
  { key: "seo_title", value: "SteelCrest Mabati – Premium Roofing Solutions Kenya", label: "Default SEO Title", group: "seo" },
  { key: "seo_description", value: "Kenya's premier supplier of high-quality mabati roofing sheets, accessories, and professional installation services. Box profile, corrugated, tile profile and more.", label: "Default SEO Description", group: "seo" },
  { key: "hero_headline", value: "Kenya's Most Trusted Roofing Specialists", label: "Hero Headline", group: "homepage" },
  { key: "hero_subheadline", value: "Premium mabati sheets, professional installation, and expert consultation — all under one roof.", label: "Hero Subheadline", group: "homepage" },
  { key: "stat_projects", value: "2,400+", label: "Stat: Projects Completed", group: "stats" },
  { key: "stat_customers", value: "15,000+", label: "Stat: Happy Customers", group: "stats" },
  { key: "stat_experience", value: "18 Years", label: "Stat: Years of Experience", group: "stats" },
  { key: "stat_counties", value: "47 Counties", label: "Stat: Counties Served", group: "stats" },
];
for (const s of settings) {
  await conn.execute(
    `INSERT INTO site_settings (\`key\`, value, label, \`group\`) VALUES (?,?,?,?)`,
    [s.key, s.value, s.label, s.group]
  );
}
console.log("✓ Site settings seeded");

await conn.end();
console.log("\n✅ All seed data inserted successfully!");
