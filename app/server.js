const express = require("express");
const { Pool } = require("pg");
const { createClient } = require("redis");

const app = express();
const port = process.env.APP_PORT || 3000;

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

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch (e) {
    res.status(500).json({ status: "db_error" });
  }
});

app.get("/", async (req, res) => {
  const cacheKey = "home_hits";

  let hits = await redis.get(cacheKey);
  hits = hits ? parseInt(hits, 10) + 1 : 1;
  await redis.set(cacheKey, hits);

  res.send(`Hello from app! Hits: ${hits}\n`);
});

(async () => {
  await redis.connect();
  app.listen(port, () => {
    console.log(`App listening on port ${port}`);
  });
})();

