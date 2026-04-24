const { Pool } = require("pg");
const { createClient } = require("redis");

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

const redis = createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
});

redis.on("error", (err) => console.error("Redis error", err));

async function main() {
  await redis.connect();
  console.log("Worker connected to Redis and Postgres");

  // Simple periodic job
  setInterval(async () => {
    try {
      const result = await pool.query("SELECT NOW()");
      console.log("Worker heartbeat at", result.rows[0].now);
    } catch (e) {
      console.error("DB error in worker", e.message);
    }
  }, 10000);
}

main().catch((e) => {
  console.error("Worker failed to start", e);
  process.exit(1);
});

