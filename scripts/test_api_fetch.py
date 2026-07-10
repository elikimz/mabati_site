import psycopg2
import json
import os

DATABASE_URL = os.environ["DATABASE_URL"]

def test_fetch():
    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()
        
        print("Checking Products...")
        cur.execute('SELECT COUNT(*) FROM products WHERE "isActive" = true')
        count = cur.fetchone()[0]
        print(f"  Active Products: {count}")
        
        print("\nChecking Categories...")
        cur.execute('SELECT id, name, slug FROM product_categories')
        cats = cur.fetchall()
        for cat in cats:
            print(f"  - {cat[1]} ({cat[2]})")
            
        print("\nChecking Blog Posts...")
        cur.execute("SELECT COUNT(*) FROM blog_posts WHERE status = 'published'")
        blog_count = cur.fetchone()[0]
        print(f"  Published Blog Posts: {blog_count}")
        
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == '__main__':
    test_fetch()
