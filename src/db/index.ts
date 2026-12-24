import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as {
  uvisionPool?: Pool;
  uvisionDb?: NodePgDatabase<typeof schema>;
};

function resolveDatabaseUrl(): string {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL environment variable is not set. Configure it before executing database operations.",
    );
  }
  return connectionString;
}

export function getPool(): Pool {
  if (!globalForDb.uvisionPool) {
    globalForDb.uvisionPool = new Pool({
      connectionString: resolveDatabaseUrl(),
    });
  }
  return globalForDb.uvisionPool;
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!globalForDb.uvisionDb) {
    globalForDb.uvisionDb = drizzle(getPool(), { schema });
  }
  return globalForDb.uvisionDb;
}

export const pool: Pool = new Proxy({} as Pool, {
  get(_target, prop) {
    const instance = getPool();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
  has(_target, prop) {
    return Reflect.has(getPool(), prop);
  },
});

export const db: NodePgDatabase<typeof schema> = new Proxy(
  {} as NodePgDatabase<typeof schema>,
  {
    get(_target, prop) {
      const instance = getDb();
      const value = Reflect.get(instance, prop, instance);
      return typeof value === "function" ? value.bind(instance) : value;
    },
    has(_target, prop) {
      return Reflect.has(getDb(), prop);
    },
  },
);
