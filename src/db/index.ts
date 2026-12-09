import "server-only";
import {Pool} from "pg";
import {drizzle} from "drizzle-orm/node-postgres";


if(! process.env.DATABASE_URL){ 
    throw new Error("DATABASE_URL is not defined");
}


const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
};

const pool = globalForDb.pool ?? new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.pool = pool;
  }

export const db = drizzle({
  client: pool,
});








