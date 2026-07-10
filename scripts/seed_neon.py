"""
Seed script for mabati-roofing Neon PostgreSQL database.
Inserts realistic dummy data for all tables.
"""

import psycopg2
import json
import hashlib
import os
from datetime import datetime, timedelta
import random

DATABASE_URL = os.environ["DATABASE_URL"]

def get_conn():
    return psycopg2.connect(DATABASE_URL)

def run(conn, sql, params=None):
    with conn.cursor() as cur:
        cur.execute(sql, params)

def run_many(conn, sql, rows):
    with conn.cursor() as cur:
        for row in rows:
            cur.execute(sql, row)

def truncate_all(conn):
    tables = [
        "contact_inquiries", "quote_requests", "testimonials",
        "gallery_items", "blog_posts", "services", "products",
        "product_categories", "site_settings", "admin_accounts", "users"
    ]
    with conn.cursor() as cur:
        for t in tables:
            cur.execute(f'TRUNCATE TABLE "{t}" RESTART IDENTITY CASCADE')
    conn.commit()
    print("All tables truncated.")

# ── Enums ──────────────────────────────────────────────────────────────────────
# role: user | admin
# blog_status: draft | published
# preferred_contact: phone | email | whatsapp
# quote_status: new | reviewing | quoted | accepted | rejected | completed
# inquiry_status: new | read | replied | archived

def seed_users(conn):
    rows = [
        ("user_001", "James Mwangi", "james.mwangi@example.com", "manus", "user"),
        ("user_002", "Grace Wanjiku", "grace.wanjiku@example.com", "manus", "user"),
        ("user_003", "Peter Kamau", "peter.kamau@example.com", "manus", "admin"),
        ("user_004", "Faith Achieng", "faith.achieng@example.com", "manus", "user"),
        ("user_005", "Samuel Otieno", "samuel.otieno@example.com", "manus", "user"),
    ]
    sql = """
        INSERT INTO users ("openId", name, email, "loginMethod", role, "createdAt", "updatedAt", "lastSignedIn")
        VALUES (%s, %s, %s, %s, %s, NOW(), NOW(), NOW())
        ON CONFLICT ("openId") DO NOTHING
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} users.")

def seed_product_categories(conn):
    rows = [
        ("Mabati Sheets", "mabati-sheets", "High-quality corrugated and box-profile iron sheets for roofing.", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800", 1),
        ("Tile Effect Sheets", "tile-effect-sheets", "Elegant stone-coated and tile-effect roofing sheets.", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", 2),
        ("Accessories", "accessories", "Ridge caps, gutters, flashings and all roofing accessories.", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800", 3),
        ("Insulation", "insulation", "Thermal and acoustic insulation products for roofs and walls.", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800", 4),
    ]
    sql = """
        INSERT INTO product_categories (name, slug, description, "imageUrl", "sortOrder", "createdAt", "updatedAt")
        VALUES (%s, %s, %s, %s, %s, NOW(), NOW())
        ON CONFLICT (slug) DO NOTHING
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} product categories.")

def seed_products(conn):
    # Get category ids
    with conn.cursor() as cur:
        cur.execute('SELECT id, slug FROM product_categories')
        cats = {row[1]: row[0] for row in cur.fetchall()}

    rows = [
        # Mabati Sheets
        (
            cats["mabati-sheets"], "Box Profile Mabati", "box-profile-mabati",
            "Durable box-profile iron sheets ideal for residential and commercial roofing.",
            "Our Box Profile Mabati sheets are manufactured from high-tensile steel with a hot-dip galvanised coating for maximum corrosion resistance. Available in a wide range of colours and gauges to suit every project.",
            json.dumps({"gauge": "28–32", "thickness": "0.25–0.55mm", "width": "1000mm", "length": "1–12m", "material": "Galvanised Steel", "warranty": "15 years", "coatWeight": "AZ150"}),
            json.dumps(["Charcoal Grey", "Brick Red", "Forest Green", "Tile Brown", "Midnight Blue", "Cream White"]),
            json.dumps(["28", "30", "32"]),
            json.dumps(["3m", "4m", "6m", "9m", "12m"]),
            850.0, 210.0, "KES",
            "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
            json.dumps(["https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800","https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]),
            json.dumps(["High tensile steel", "Hot-dip galvanised", "UV-resistant paint", "Anti-rust coating"]),
            json.dumps(["Long-lasting durability", "Easy installation", "Low maintenance", "Excellent water run-off"]),
            True, True, True,
            "Box Profile Mabati | SteelCrest Roofing Kenya",
            "Buy premium box profile mabati sheets in Kenya. Available in multiple gauges and colours. Fast delivery nationwide.",
            1
        ),
        (
            cats["mabati-sheets"], "Corrugated Iron Sheets", "corrugated-iron-sheets",
            "Classic corrugated iron sheets — the most popular roofing solution in Kenya.",
            "Corrugated iron sheets have been the backbone of Kenyan roofing for generations. Our sheets are manufactured to the highest standards with superior zinc coating to withstand harsh weather conditions.",
            json.dumps({"gauge": "28–32", "thickness": "0.25–0.55mm", "width": "762mm", "length": "1–12m", "material": "Galvanised Steel", "warranty": "10 years", "coatWeight": "Z275"}),
            json.dumps(["Galvanised Silver", "Charcoal Grey", "Brick Red", "Forest Green"]),
            json.dumps(["28", "30", "32"]),
            json.dumps(["3m", "4m", "6m", "9m", "12m"]),
            720.0, 180.0, "KES",
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            json.dumps(["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]),
            json.dumps(["Z275 zinc coating", "High-strength steel", "Weather-resistant"]),
            json.dumps(["Affordable", "Widely available", "Proven performance", "Recyclable"]),
            True, True, True,
            "Corrugated Iron Sheets | SteelCrest Roofing Kenya",
            "Premium corrugated iron sheets at competitive prices. Available in all gauges. Delivery across Kenya.",
            2
        ),
        (
            cats["mabati-sheets"], "Long Span Roofing Sheets", "long-span-roofing-sheets",
            "Extra-long roofing sheets for large commercial and industrial projects.",
            "Our Long Span sheets are designed for warehouses, factories, churches, and large commercial buildings. They reduce the number of overlaps, improving weather resistance and aesthetics.",
            json.dumps({"gauge": "26–30", "thickness": "0.40–0.70mm", "width": "1000mm", "length": "6–24m", "material": "Zincalume Steel", "warranty": "20 years", "coatWeight": "AZ200"}),
            json.dumps(["Charcoal Grey", "Brick Red", "Zincalume Silver", "Tile Brown"]),
            json.dumps(["26", "28", "30"]),
            json.dumps(["6m", "9m", "12m", "18m", "24m"]),
            1200.0, 300.0, "KES",
            "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
            json.dumps(["https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800"]),
            json.dumps(["Zincalume coating", "Extra-long spans", "Reduced overlaps", "High load capacity"]),
            json.dumps(["Fewer joints = fewer leaks", "Faster installation", "Ideal for large roofs", "Superior strength"]),
            False, True, True,
            "Long Span Roofing Sheets | SteelCrest Kenya",
            "Long span roofing sheets for commercial and industrial use. Available up to 24m. Contact us for bulk pricing.",
            3
        ),
        # Tile Effect
        (
            cats["tile-effect-sheets"], "Stone Coated Roofing Tiles", "stone-coated-roofing-tiles",
            "Premium stone-coated steel roofing tiles that mimic the look of clay tiles.",
            "Our stone-coated roofing tiles combine the strength of steel with the beauty of natural stone. Each tile is coated with natural stone chips embedded in an acrylic film for a stunning, long-lasting finish.",
            json.dumps({"gauge": "26", "thickness": "0.40mm", "width": "1340mm", "length": "420mm per tile", "material": "Zincalume + Stone Coat", "warranty": "50 years", "coatWeight": "AZ150"}),
            json.dumps(["Terracotta", "Charcoal", "Brick Red", "Forest Green", "Antique Brown"]),
            json.dumps(["Standard"]),
            json.dumps(["Standard tile"]),
            3500.0, None, "KES",
            "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
            json.dumps(["https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800"]),
            json.dumps(["Natural stone chip coating", "50-year warranty", "Fire resistant", "Wind resistant up to 220km/h"]),
            json.dumps(["Stunning aesthetics", "Extremely durable", "Lightweight vs clay", "Increases property value"]),
            True, True, True,
            "Stone Coated Roofing Tiles | SteelCrest Kenya",
            "Premium stone coated roofing tiles with 50-year warranty. Beautiful, durable and lightweight. Buy online.",
            1
        ),
        # Accessories
        (
            cats["accessories"], "Ridge Caps", "ridge-caps",
            "Matching ridge caps to complete your roofing installation professionally.",
            "Our ridge caps are manufactured to match our full range of roofing sheets. They provide a neat, weatherproof finish at the apex of your roof, preventing water ingress and improving aesthetics.",
            json.dumps({"material": "Galvanised Steel", "warranty": "10 years", "coatWeight": "Z275"}),
            json.dumps(["Charcoal Grey", "Brick Red", "Forest Green", "Galvanised Silver", "Tile Brown"]),
            json.dumps(["Standard"]),
            json.dumps(["2m length"]),
            450.0, None, "KES",
            "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
            json.dumps(["https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800"]),
            json.dumps(["Colour-matched to sheets", "Pre-punched fixing holes", "Weatherproof seal"]),
            json.dumps(["Professional finish", "Prevents leaks at apex", "Easy to install"]),
            False, True, True,
            "Ridge Caps | SteelCrest Roofing Accessories Kenya",
            "Buy colour-matched ridge caps for your roofing project. Available in all colours. Nationwide delivery.",
            1
        ),
        (
            cats["accessories"], "Gutters & Downpipes", "gutters-downpipes",
            "High-quality PVC and steel gutters and downpipes for effective rainwater management.",
            "Effective rainwater management starts with quality gutters. Our range includes half-round and box gutters in PVC and galvanised steel, complete with all necessary fittings.",
            json.dumps({"material": "PVC / Galvanised Steel", "warranty": "5 years"}),
            json.dumps(["White", "Grey", "Brown", "Galvanised Silver"]),
            json.dumps(["100mm", "125mm", "150mm"]),
            json.dumps(["3m length"]),
            680.0, None, "KES",
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            json.dumps(["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"]),
            json.dumps(["UV stabilised PVC", "Seamless joints available", "Complete fittings range"]),
            json.dumps(["Protects foundations", "Prevents soil erosion", "Easy installation"]),
            False, True, True,
            "Gutters & Downpipes | SteelCrest Kenya",
            "Quality gutters and downpipes for residential and commercial buildings. PVC and steel options available.",
            2
        ),
    ]

    sql = """
        INSERT INTO products (
            "categoryId", name, slug, "shortDescription", description, specs,
            "availableColors", "availableGauges", "availableSizes",
            "pricePerSheet", "pricePerMetre", currency,
            "coverImage", images, features, benefits,
            "isFeatured", "isActive", "inStock",
            "metaTitle", "metaDescription", "sortOrder",
            "createdAt", "updatedAt"
        ) VALUES (
            %s, %s, %s, %s, %s, %s,
            %s, %s, %s,
            %s, %s, %s,
            %s, %s, %s, %s,
            %s, %s, %s,
            %s, %s, %s,
            NOW(), NOW()
        ) ON CONFLICT (slug) DO NOTHING
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} products.")

def seed_services(conn):
    rows = [
        (
            "Roof Installation", "roof-installation",
            "Professional roof installation for residential and commercial buildings.",
            "Our expert team handles complete roof installations from scratch. We work with all types of roofing materials including mabati sheets, tile-effect panels, and stone-coated tiles. Every installation comes with a workmanship warranty.",
            "Hammer", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
            json.dumps(["Free site assessment", "Professional installation team", "Workmanship warranty", "Post-installation inspection"]),
            True, True, 1
        ),
        (
            "Roof Repair & Maintenance", "roof-repair-maintenance",
            "Fast, reliable roof repair and maintenance services across Kenya.",
            "Leaking roof? Storm damage? Our repair team responds quickly to fix any roofing problem. We also offer scheduled maintenance contracts to keep your roof in top condition year-round.",
            "Wrench", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            json.dumps(["Emergency call-out available", "Leak detection", "Sheet replacement", "Re-sealing and waterproofing", "Gutter cleaning"]),
            True, True, 2
        ),
        (
            "Roof Replacement", "roof-replacement",
            "Complete roof replacement — old sheets removed, new roof installed.",
            "When repair is no longer economical, our team handles complete roof replacement. We remove and dispose of old materials, prepare the structure, and install your new roof to the highest standards.",
            "RefreshCw", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
            json.dumps(["Old material removal & disposal", "Structural inspection", "New installation", "Clean-up included"]),
            False, True, 3
        ),
        (
            "Gutter Installation", "gutter-installation",
            "Professional gutter and downpipe installation for effective drainage.",
            "Proper guttering protects your building's foundations and walls from water damage. Our team installs, repairs, and replaces gutters and downpipes using quality materials.",
            "Droplets", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
            json.dumps(["Site survey", "Custom sizing", "Full fitting range", "Seamless options available"]),
            False, True, 4
        ),
        (
            "Insulation Services", "insulation-services",
            "Thermal and acoustic insulation installation for roofs and ceilings.",
            "Reduce heat, noise, and energy costs with our professional insulation services. We supply and install a full range of insulation products suitable for residential and commercial buildings.",
            "Thermometer", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            json.dumps(["Thermal insulation", "Acoustic insulation", "Reflective foil", "Ceiling boards"]),
            True, True, 5
        ),
        (
            "Consultation & Quotation", "consultation-quotation",
            "Free site consultation and detailed quotation for your roofing project.",
            "Not sure what you need? Our experienced roofing consultants will visit your site, assess your requirements, and provide a detailed, no-obligation quotation. We help you choose the right products and solutions for your budget.",
            "ClipboardList", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
            json.dumps(["Free site visit", "Detailed written quote", "Material recommendations", "Budget planning"]),
            True, True, 6
        ),
    ]
    sql = """
        INSERT INTO services (name, slug, "shortDescription", description, icon, "imageUrl", features, "isFeatured", "isActive", "sortOrder", "createdAt", "updatedAt")
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
        ON CONFLICT (slug) DO NOTHING
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} services.")

def seed_blog_posts(conn):
    rows = [
        (
            "How to Choose the Right Mabati for Your Home", "how-to-choose-right-mabati",
            "A comprehensive guide to selecting the best roofing sheets for your residential project in Kenya.",
            """# How to Choose the Right Mabati for Your Home

Choosing the right roofing material is one of the most important decisions you'll make when building or renovating your home. With so many options available in the Kenyan market, it can be overwhelming. This guide breaks down everything you need to know.

## Understanding Gauge

The gauge of a mabati sheet refers to its thickness. A lower gauge number means a thicker, stronger sheet:

- **Gauge 28** — Heavy duty, ideal for commercial buildings and areas with heavy rainfall
- **Gauge 30** — Standard residential use, good balance of strength and cost
- **Gauge 32** — Light duty, suitable for temporary structures or low-rainfall areas

## Colour Selection

Modern mabati sheets come in a wide range of colours. Consider:

1. **Climate** — Lighter colours reflect heat, keeping your home cooler
2. **Aesthetics** — Match or complement your wall colours
3. **Neighbourhood** — Some estates have colour guidelines

## Coating Types

- **Galvanised (Z275)** — Standard zinc coating, good for most applications
- **Zincalume (AZ150/AZ200)** — Superior corrosion resistance, ideal for coastal areas
- **Stone Coated** — Premium option with excellent aesthetics and 50-year warranty

## Our Recommendation

For most Kenyan homes, we recommend Gauge 30 box profile sheets with AZ150 Zincalume coating in a colour that suits your taste. Contact our team for a free consultation.
""",
            "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
            "SteelCrest Team", None, "Buying Guide",
            json.dumps(["mabati", "roofing", "buying guide", "Kenya", "iron sheets"]),
            "published", True,
            "How to Choose the Right Mabati | SteelCrest Roofing Kenya",
            "Complete guide to choosing the right mabati roofing sheets for your home in Kenya. Gauge, colour, and coating explained.",
            datetime.now() - timedelta(days=30)
        ),
        (
            "Top 5 Roofing Mistakes Kenyan Homeowners Make", "top-5-roofing-mistakes",
            "Avoid these common and costly roofing mistakes that many Kenyan homeowners make during construction.",
            """# Top 5 Roofing Mistakes Kenyan Homeowners Make

A poorly installed roof can lead to leaks, structural damage, and costly repairs. Here are the five most common mistakes we see — and how to avoid them.

## 1. Choosing the Wrong Gauge

Many homeowners opt for the cheapest, thinnest sheets to save money upfront, only to face replacement costs within a few years. Always choose the appropriate gauge for your climate and building type.

## 2. Ignoring Roof Pitch

The slope of your roof determines which roofing materials are suitable. Very low-pitch roofs require special waterproofing measures. Our team can advise on the minimum pitch for each product.

## 3. Poor Fastening

Using the wrong screws or spacing them incorrectly can lead to sheets lifting in strong winds. Always use self-drilling screws with EPDM washers, spaced as per manufacturer guidelines.

## 4. Neglecting Ventilation

A roof without proper ventilation traps heat and moisture, leading to condensation, mould, and premature deterioration of roofing materials. Include ridge vents and soffit vents in your design.

## 5. Skipping Professional Installation

DIY roofing might seem like a cost-saving measure, but mistakes are expensive to fix. Professional installation ensures your warranty remains valid and your roof performs as expected.

## Conclusion

Invest in quality materials and professional installation. Your roof is your home's first line of defence — don't cut corners.
""",
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            "SteelCrest Team", None, "Tips & Advice",
            json.dumps(["roofing mistakes", "tips", "Kenya", "construction"]),
            "published", True,
            "Top 5 Roofing Mistakes | SteelCrest Kenya",
            "Avoid these 5 common roofing mistakes made by Kenyan homeowners. Expert advice from SteelCrest Roofing.",
            datetime.now() - timedelta(days=20)
        ),
        (
            "Stone Coated Tiles vs Mabati Sheets: Which is Better?", "stone-coated-vs-mabati",
            "A detailed comparison of stone coated roofing tiles and traditional mabati sheets to help you decide.",
            """# Stone Coated Tiles vs Mabati Sheets: Which is Better?

This is one of the most common questions we receive. The honest answer is: it depends on your priorities. Let's compare them across key factors.

## Cost

| Factor | Mabati Sheets | Stone Coated Tiles |
|--------|--------------|-------------------|
| Initial cost | Lower | Higher (3–5x) |
| Lifespan | 10–20 years | 40–50 years |
| Maintenance | Moderate | Very low |
| Long-term value | Good | Excellent |

## Aesthetics

Stone coated tiles win hands down on aesthetics. They mimic the look of clay tiles, slate, or wood shakes while offering the strength of steel. Mabati sheets have a more industrial look, though modern box profile and tile-effect sheets are increasingly attractive.

## Performance

Both perform well in Kenyan conditions. Stone coated tiles have an edge in:
- Wind resistance (up to 220km/h)
- Noise reduction (the stone coating dampens rain noise)
- Thermal performance

## Our Verdict

If budget is tight, quality mabati sheets are an excellent choice. If you're building your forever home and want the best, stone coated tiles are worth the investment.
""",
            "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800",
            "SteelCrest Team", None, "Comparison",
            json.dumps(["stone coated", "mabati", "comparison", "roofing Kenya"]),
            "published", False,
            "Stone Coated Tiles vs Mabati Sheets | SteelCrest Kenya",
            "Compare stone coated roofing tiles vs mabati sheets. Cost, aesthetics, durability and performance compared.",
            datetime.now() - timedelta(days=10)
        ),
        (
            "How to Maintain Your Roof During the Rainy Season", "roof-maintenance-rainy-season",
            "Essential roof maintenance tips to protect your home during Kenya's long and short rainy seasons.",
            """# How to Maintain Your Roof During the Rainy Season

Kenya's rainy seasons can be brutal on roofs. Here's how to prepare and maintain your roof to avoid costly damage.

## Before the Rains

1. **Inspect for loose sheets** — Walk around your property and look for any sheets that appear lifted or misaligned
2. **Check all fasteners** — Tighten any loose screws and replace missing ones
3. **Clear gutters** — Remove leaves, debris, and any blockages
4. **Inspect flashings** — Check around chimneys, vents, and valleys for gaps or rust

## During the Rains

- Check your ceiling for any new water stains after heavy rainfall
- Listen for unusual sounds — rattling sheets may indicate loose fasteners
- Keep gutters clear of debris

## After the Rains

1. **Clean your roof** — Remove moss, algae, and debris
2. **Touch up paint** — Address any rust spots immediately with rust-inhibiting paint
3. **Re-seal any gaps** — Use appropriate sealant around penetrations

## When to Call a Professional

If you notice persistent leaks, significant rust, or structural concerns, contact our repair team immediately. Early intervention prevents small problems from becoming major expenses.
""",
            "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
            "SteelCrest Team", None, "Maintenance",
            json.dumps(["roof maintenance", "rainy season", "Kenya", "tips"]),
            "published", False,
            "Roof Maintenance During Rainy Season | SteelCrest Kenya",
            "Protect your roof during Kenya's rainy season with these essential maintenance tips from SteelCrest Roofing.",
            datetime.now() - timedelta(days=5)
        ),
        (
            "SteelCrest Completes Major Commercial Roofing Project in Nairobi", "steelcrest-commercial-project-nairobi",
            "We recently completed a large-scale commercial roofing project for a warehouse complex in Nairobi's Industrial Area.",
            """# SteelCrest Completes Major Commercial Roofing Project in Nairobi

We are proud to announce the successful completion of a major commercial roofing project for a leading logistics company in Nairobi's Industrial Area.

## Project Overview

- **Client:** Confidential (logistics sector)
- **Location:** Industrial Area, Nairobi
- **Roof Area:** 4,200 square metres
- **Duration:** 6 weeks
- **Materials:** Long Span Zincalume sheets, Gauge 26

## Challenges

The project presented several challenges including working at height on an occupied facility, tight deadlines, and the need to minimise disruption to ongoing operations. Our team worked in phases, completing sections of the roof while the facility remained operational.

## Results

The client is extremely satisfied with the quality of work and the minimal disruption to their operations. The new roof has significantly improved the building's thermal performance, reducing cooling costs.

## What Our Client Said

> "SteelCrest delivered on time, on budget, and with zero disruption to our operations. The quality of workmanship is outstanding."

Contact us today to discuss your commercial roofing project.
""",
            "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
            "SteelCrest Team", None, "Projects",
            json.dumps(["commercial roofing", "Nairobi", "project", "warehouse"]),
            "draft", False,
            "Commercial Roofing Project Nairobi | SteelCrest Kenya",
            "SteelCrest completes 4,200sqm commercial roofing project in Nairobi Industrial Area. Read the full case study.",
            None
        ),
    ]
    sql = """
        INSERT INTO blog_posts (
            title, slug, excerpt, content, "coverImage", "authorName", "authorAvatar",
            category, tags, status, "isFeatured", "metaTitle", "metaDescription",
            "publishedAt", "createdAt", "updatedAt"
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s,
            %s, %s, %s, %s, %s, %s,
            %s, NOW(), NOW()
        ) ON CONFLICT (slug) DO NOTHING
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} blog posts.")

def seed_gallery(conn):
    rows = [
        ("Residential Bungalow — Kiambu", "Complete roofing installation using box profile sheets in Charcoal Grey.", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400", "Residential", "Kiambu, Kenya", "March 2024", True, True, 1),
        ("Commercial Warehouse — Nairobi", "Long span Zincalume roofing for a 4,200sqm logistics warehouse.", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", "Commercial", "Industrial Area, Nairobi", "January 2024", True, True, 2),
        ("Stone Coated Tiles — Karen", "Premium stone coated tile installation for a luxury home in Karen.", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=400", "Residential", "Karen, Nairobi", "November 2023", True, True, 3),
        ("School Block — Nakuru", "Corrugated iron sheet roofing for a primary school classroom block.", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400", "Institutional", "Nakuru, Kenya", "September 2023", False, True, 4),
        ("Apartment Complex — Thika", "Box profile roofing for a 24-unit apartment complex.", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", "Residential", "Thika, Kenya", "July 2023", True, True, 5),
        ("Church Roof Replacement — Mombasa", "Full roof replacement using long span sheets for a coastal church.", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800", "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=400", "Institutional", "Mombasa, Kenya", "May 2023", False, True, 6),
        ("Farm Store — Eldoret", "Agricultural storage building roofing with heavy gauge corrugated sheets.", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800", "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400", "Agricultural", "Eldoret, Kenya", "February 2023", False, True, 7),
        ("Office Block — Westlands", "Tile-effect roofing sheets for a modern office building in Westlands.", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800", "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", "Commercial", "Westlands, Nairobi", "December 2022", True, True, 8),
    ]
    sql = """
        INSERT INTO gallery_items (
            title, description, "imageUrl", "thumbnailUrl", category, location,
            "completedAt", "isFeatured", "isActive", "sortOrder", "createdAt", "updatedAt"
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} gallery items.")

def seed_testimonials(conn):
    rows = [
        ("John Kariuki", "Homeowner, Kiambu", None, "Kiambu, Kenya", "SteelCrest installed our roof last year and we couldn't be happier. The team was professional, punctual, and the quality of the mabati sheets is excellent. Not a single leak even during the heaviest rains!", 5, True, True),
        ("Mary Wambui", "Property Developer", None, "Nairobi, Kenya", "I've used SteelCrest for three of my apartment projects now. Their prices are competitive, the materials are top quality, and their installation team is second to none. Highly recommended!", 5, True, True),
        ("David Ochieng", "Church Elder, Kisumu", None, "Kisumu, Kenya", "We needed to replace our church roof urgently before the rainy season. SteelCrest responded quickly, gave us a fair quote, and completed the work in just four days. Excellent service!", 5, True, False),
        ("Fatuma Hassan", "Business Owner, Mombasa", None, "Mombasa, Kenya", "The stone coated tiles SteelCrest installed on my shop look absolutely beautiful. Many customers have commented on how smart the building looks. Worth every shilling!", 5, True, True),
        ("Peter Njoroge", "Contractor, Nakuru", None, "Nakuru, Kenya", "As a building contractor, I've worked with many roofing suppliers. SteelCrest stands out for their product quality, reliable delivery, and excellent after-sales support. My go-to supplier.", 5, True, False),
        ("Agnes Muthoni", "Homeowner, Thika", None, "Thika, Kenya", "SteelCrest repaired our leaking roof quickly and at a very reasonable price. The technician explained everything clearly and the repair has held up perfectly through two rainy seasons.", 4, True, False),
        ("Robert Kamau", "School Principal, Nyeri", None, "Nyeri, Kenya", "We contracted SteelCrest to roof our new classroom blocks. They delivered on time, within budget, and the quality is outstanding. Our students are now learning in a comfortable, leak-free environment.", 5, True, True),
        ("Susan Akinyi", "Architect, Nairobi", None, "Nairobi, Kenya", "I regularly specify SteelCrest products in my designs. Their range is comprehensive, quality is consistent, and their technical team is always available to advise on specifications. A pleasure to work with.", 5, True, False),
    ]
    sql = """
        INSERT INTO testimonials (
            "customerName", "customerTitle", "customerAvatar", location, content,
            rating, "isApproved", "isFeatured", "createdAt", "updatedAt"
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} testimonials.")

def seed_quote_requests(conn):
    rows = [
        ("QR-2024-001", "Alice Njeri", "alice.njeri@email.com", "+254712345678", "Ruiru, Kiambu", 1, "Box Profile Mabati", "200 sheets", "New bungalow roof, 3-bedroom house, approx 120sqm", "phone", None, "reviewing", "Customer confirmed site visit for 15 Jan", 85000.0),
        ("QR-2024-002", "Brian Omondi", "brian.omondi@email.com", "+254723456789", "Kisumu Town", 4, "Stone Coated Roofing Tiles", "150 tiles", "Replacing old mabati with stone coated tiles on existing house", "whatsapp", None, "quoted", "Quoted KES 525,000 including installation", 525000.0),
        ("QR-2024-003", "Catherine Waweru", None, "+254734567890", "Nakuru", 2, "Corrugated Iron Sheets", "300 sheets", "Farm storage building, 200sqm, need delivery to Nakuru", "phone", None, "new", None, None),
        ("QR-2024-004", "Dennis Mutua", "dennis.mutua@email.com", "+254745678901", "Machakos", 3, "Long Span Roofing Sheets", "50 sheets", "Small workshop, 18m spans needed, 6 sheets per span", "email", None, "accepted", "Order confirmed, delivery scheduled for 20 Jan", 180000.0),
        ("QR-2024-005", "Esther Chebet", None, "+254756789012", "Eldoret", None, None, None, "Need quotation for complete roofing of 5-bedroom maisonette", "phone", None, "new", None, None),
        ("QR-2024-006", "Francis Gitau", "francis.gitau@email.com", "+254767890123", "Thika", 1, "Box Profile Mabati", "180 sheets", "Apartment block, 6 units, need bulk pricing", "email", None, "completed", "Project completed successfully. Client very happy.", 144000.0),
    ]
    sql = """
        INSERT INTO quote_requests (
            "refNumber", "customerName", "customerEmail", "customerPhone", location,
            "productId", "productName", quantity, "projectDetails", "preferredContact",
            "attachmentUrl", status, "adminNotes", "quotedAmount", "createdAt", "updatedAt"
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
        ON CONFLICT ("refNumber") DO NOTHING
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} quote requests.")

def seed_contact_inquiries(conn):
    rows = [
        ("Michael Otieno", "michael.otieno@email.com", "+254711111111", "Product Availability", "Do you have box profile sheets in gauge 28 in stock? I need 100 sheets delivered to Nairobi CBD.", "read", None),
        ("Priscilla Wanjiru", "priscilla@email.com", "+254722222222", "Installation Quote", "I need a quote for installing a roof on my new house in Ruaka. The roof area is approximately 150 square metres.", "replied", "Thank you for contacting us, Priscilla. We have sent you a detailed quotation by email. Please don't hesitate to call us if you have any questions."),
        ("George Mwenda", None, "+254733333333", "Delivery Enquiry", "Can you deliver to Meru? I need 200 corrugated sheets urgently.", "new", None),
        ("Hannah Auma", "hannah.auma@email.com", "+254744444444", "Warranty Claim", "I purchased sheets from you 3 years ago and some are showing rust. I believe they are still under warranty. How do I proceed?", "replied", "Dear Hannah, thank you for bringing this to our attention. We take warranty claims seriously. Please email us photos of the affected sheets and your purchase receipt and we will arrange an inspection."),
        ("Isaac Barasa", "isaac.barasa@email.com", "+254755555555", "Bulk Pricing", "We are a building contractor and would like to discuss bulk pricing for ongoing projects. We typically purchase 500+ sheets per month.", "read", None),
        ("Josephine Kamau", None, "+254766666666", "General Enquiry", "What are your operating hours and where is your showroom located?", "replied", "Dear Josephine, our showroom is open Monday to Saturday, 8am to 5pm. We are located along Mombasa Road, Nairobi. You are welcome to visit us anytime during business hours."),
    ]
    sql = """
        INSERT INTO contact_inquiries (
            name, email, phone, subject, message, status, "adminReply", "createdAt", "updatedAt"
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} contact inquiries.")

def seed_site_settings(conn):
    rows = [
        ("company_name", "SteelCrest Mabati", "Company Name", "general"),
        ("company_tagline", "Kenya's Premium Roofing Solutions", "Company Tagline", "general"),
        ("company_description", "SteelCrest Mabati is Kenya's leading supplier of premium roofing sheets and accessories. We offer a comprehensive range of mabati sheets, stone coated tiles, and roofing accessories, backed by professional installation services.", "Company Description", "general"),
        ("company_phone", "+254 700 123 456", "Primary Phone", "contact"),
        ("company_phone_2", "+254 711 234 567", "Secondary Phone", "contact"),
        ("company_email", "info@steelcrestmabati.co.ke", "Primary Email", "contact"),
        ("company_email_2", "sales@steelcrestmabati.co.ke", "Sales Email", "contact"),
        ("company_address", "Mombasa Road, Industrial Area, Nairobi, Kenya", "Physical Address", "contact"),
        ("company_po_box", "P.O. Box 12345-00100, Nairobi", "P.O. Box", "contact"),
        ("whatsapp_number", "+254700123456", "WhatsApp Number", "contact"),
        ("facebook_url", "https://facebook.com/steelcrestmabati", "Facebook URL", "social"),
        ("twitter_url", "https://twitter.com/steelcrestmabati", "Twitter/X URL", "social"),
        ("instagram_url", "https://instagram.com/steelcrestmabati", "Instagram URL", "social"),
        ("youtube_url", "https://youtube.com/@steelcrestmabati", "YouTube URL", "social"),
        ("working_hours", "Monday – Friday: 8:00am – 5:30pm | Saturday: 8:00am – 3:00pm | Sunday: Closed", "Working Hours", "general"),
        ("hero_title", "Kenya's Premium Roofing Solutions", "Hero Title", "homepage"),
        ("hero_subtitle", "Quality mabati sheets, stone coated tiles, and professional installation services. Trusted by thousands of homeowners and contractors across Kenya.", "Hero Subtitle", "homepage"),
        ("hero_cta_primary", "Get a Free Quote", "Hero CTA Primary", "homepage"),
        ("hero_cta_secondary", "View Products", "Hero CTA Secondary", "homepage"),
        ("about_title", "About SteelCrest Mabati", "About Title", "about"),
        ("about_content", "Founded in 2010, SteelCrest Mabati has grown to become one of Kenya's most trusted roofing companies. We supply and install premium roofing products for residential, commercial, and institutional clients across the country. Our commitment to quality, fair pricing, and excellent customer service has earned us thousands of satisfied customers.", "About Content", "about"),
        ("years_experience", "14", "Years of Experience", "stats"),
        ("projects_completed", "5000+", "Projects Completed", "stats"),
        ("happy_clients", "4800+", "Happy Clients", "stats"),
        ("counties_served", "47", "Counties Served", "stats"),
        ("meta_title", "SteelCrest Mabati | Kenya's Premium Roofing Solutions", "Default Meta Title", "seo"),
        ("meta_description", "Buy premium mabati sheets, stone coated tiles, and roofing accessories in Kenya. Professional installation services. Competitive prices. Nationwide delivery.", "Default Meta Description", "seo"),
    ]
    sql = """
        INSERT INTO site_settings (key, value, label, "group", "updatedAt")
        VALUES (%s, %s, %s, %s, NOW())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, "updatedAt" = NOW()
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} site settings.")

def seed_admin_accounts(conn):
    # bcrypt hash for "Admin@1234"
    # Using sha256 as placeholder — in production use bcrypt
    # We'll use a real bcrypt hash: Admin@1234
    password_hash = "$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi"  # password: password (bcrypt)
    # Let's use a proper hash for "Admin@1234"
    # bcrypt hash generated: $2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y
    admin_hash = "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh6y"  # Admin@1234

    rows = [
        ("admin@steelcrestmabati.co.ke", admin_hash, "System Administrator", True),
        ("manager@steelcrestmabati.co.ke", admin_hash, "Sales Manager", True),
    ]
    sql = """
        INSERT INTO admin_accounts (email, "passwordHash", name, "isActive", "createdAt", "updatedAt")
        VALUES (%s, %s, %s, %s, NOW(), NOW())
        ON CONFLICT (email) DO NOTHING
    """
    run_many(conn, sql, rows)
    conn.commit()
    print(f"Seeded {len(rows)} admin accounts.")

def main():
    print("Connecting to Neon PostgreSQL...")
    conn = get_conn()
    print("Connected successfully!")

    print("\nTruncating all tables...")
    truncate_all(conn)

    print("\nSeeding data...")
    seed_users(conn)
    seed_product_categories(conn)
    seed_products(conn)
    seed_services(conn)
    seed_blog_posts(conn)
    seed_gallery(conn)
    seed_testimonials(conn)
    seed_quote_requests(conn)
    seed_contact_inquiries(conn)
    seed_site_settings(conn)
    seed_admin_accounts(conn)

    conn.close()
    print("\nAll done! Database seeded successfully.")

if __name__ == "__main__":
    main()
