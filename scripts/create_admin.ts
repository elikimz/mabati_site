import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import bcrypt from "bcryptjs";
import { adminAccounts } from "../drizzle/schema";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

// Usage: tsx scripts/create_admin.ts <email> <password> [name]
const [, , email, password, name] = process.argv;

if (!email || !password) {
  console.error("Usage: tsx scripts/create_admin.ts <email> <password> [name]");
  process.exit(1);
}

if (password.length < 8) {
  console.error("Password must be at least 8 characters.");
  process.exit(1);
}

async function createAdminAccount() {
  const pool = new Pool({
    connectionString: DATABASE_URL,
  });

  const db = drizzle(pool);

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await db.insert(adminAccounts).values({
      email,
      passwordHash,
      name: name ?? null,
      isActive: true,
    });

    console.log(`Admin account created successfully for ${email}!`);
  } catch (error) {
    console.error("Error creating admin account:", error);
  } finally {
    await pool.end();
  }
}

createAdminAccount();
