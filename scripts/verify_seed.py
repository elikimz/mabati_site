import os
import psycopg2

DATABASE_URL = os.environ["DATABASE_URL"]

conn = psycopg2.connect(DATABASE_URL)
cur = conn.cursor()

tables = [
    "users", "product_categories", "products", "services",
    "blog_posts", "gallery_items", "testimonials",
    "quote_requests", "contact_inquiries", "site_settings", "admin_accounts"
]

print(f"{'Table':<25} {'Rows':>6}")
print("-" * 35)
for t in tables:
    cur.execute(f'SELECT COUNT(*) FROM "{t}"')
    count = cur.fetchone()[0]
    print(f"{t:<25} {count:>6}")

# Show sample products
print("\n--- Sample Products ---")
cur.execute('SELECT id, name, "pricePerSheet", "isFeatured" FROM products LIMIT 6')
for row in cur.fetchall():
    print(f"  [{row[0]}] {row[1]} | KES {row[2]} | Featured: {row[3]}")

# Show sample blog posts
print("\n--- Blog Posts ---")
cur.execute('SELECT id, title, status, "isFeatured" FROM blog_posts')
for row in cur.fetchall():
    print(f"  [{row[0]}] {row[1][:50]} | {row[2]} | Featured: {row[3]}")

# Show admin accounts
print("\n--- Admin Accounts ---")
cur.execute('SELECT email, name, "isActive" FROM admin_accounts')
for row in cur.fetchall():
    print(f"  {row[0]} | {row[1]} | Active: {row[2]}")

conn.close()
