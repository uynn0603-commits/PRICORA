import postgres from "postgres";
import { env } from "./env";

export type Sql = postgres.Sql;
export type Tx = postgres.TransactionSql;

// One pool per server process; Next's dev server reloads modules, so keep it on globalThis.
const holder = globalThis as unknown as { picoraSql?: Sql };

export function db(): Sql {
  if (!holder.picoraSql) {
    holder.picoraSql = postgres(env.databaseUrl, {
      max: Number(process.env.DATABASE_POOL_MAX) || 5,
      idle_timeout: 20,
      onnotice: () => {},
      transform: { column: { from: postgres.toCamel } },
      connection: { TimeZone: env.timezone },
    });
  }
  return holder.picoraSql;
}

// Row-level security only lets this transaction see rows of `studioId`.
export async function asStudio<T>(studioId: string, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return (await db().begin(async (tx) => {
    await tx`select set_config('app.studio_id', ${studioId}, true)`;
    return fn(tx);
  })) as T;
}

// Cross-studio access for sign-in, public galleries and the platform console.
export async function asSystem<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  return (await db().begin(async (tx) => {
    await tx`select set_config('app.bypass', 'on', true)`;
    return fn(tx);
  })) as T;
}

// Maps Postgres errors to a short Vietnamese message. Unknown errors stay with the generic 500 handler.
export function postgresUserError(error: unknown): string | null {
  let current: unknown = error;
  for (let depth = 0; current && typeof current === "object" && depth < 4; depth += 1) {
    const code = "code" in current ? String(current.code) : "";
    const message = "message" in current ? String(current.message) : "";
    if (code === "42703" || code === "42P01" || /does not exist/i.test(message)) {
      return "Cơ sở dữ liệu chưa cập nhật. Chạy npm run db:migrate trên Neon rồi thử lại.";
    }
    if (code === "23505") return "Thiệp này bị trùng. Đổi tên chú rể hoặc cô dâu rồi lưu lại.";
    if (code === "23503") return "Album không còn tồn tại.";
    if (code === "42501") return "Tài khoản database không đủ quyền ghi thiệp.";
    current = "cause" in current ? current.cause : null;
  }
  return null;
}
