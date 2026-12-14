import postgres from "postgres";
import { hashPassword, newId } from "../src/server/crypto";

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@picora.vn").trim().toLowerCase();
  const name = process.env.ADMIN_NAME || "Quản trị PICORA";
  const password = process.env.ADMIN_PASSWORD || `PicoraAdmin!${Math.random().toString(36).slice(2, 10)}`;
  const databaseUrl = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
  const hash = await hashPassword(password);

  if (!databaseUrl) {
    console.error("Thiếu MIGRATION_DATABASE_URL hoặc DATABASE_URL (chuỗi Neon owner).");
    process.exit(1);
  }

  const sql = postgres(databaseUrl, { max: 1, ssl: "require" });
  try {
    const [existing] = await sql<{ id: string }[]>`
      select id from users where lower(email) = lower(${email})`;
    if (existing) {
      await sql`
        update users
        set name = ${name}, password_hash = ${hash}, platform_admin = true
        where id = ${existing.id}`;
    } else {
      await sql`
        insert into users (id, name, email, password_hash, platform_admin)
        values (${newId("usr")}, ${name}, ${email}, ${hash}, true)`;
    }
    const [row] = await sql<{ email: string; platformAdmin: boolean }[]>`
      select email, platform_admin from users where lower(email) = lower(${email})`;
    console.log(JSON.stringify({ ok: true, email: row?.email, platformAdmin: row?.platformAdmin, password }, null, 2));
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
