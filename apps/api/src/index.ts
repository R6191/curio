import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import authPlugin from "./plugins/auth.js";
import { keywordRoutes } from "./routes/keywords.js";
import { feedRoutes } from "./routes/feeds.js";
import { articleRoutes } from "./routes/articles.js";
import { batchRoutes } from "./routes/batch.js";

const app = Fastify({ logger: true });

app.register(cors, {
  origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
});

app.register(authPlugin);

app.get("/health", async () => ({ status: "ok" }));

app.register(keywordRoutes, { prefix: "/api" });
app.register(feedRoutes, { prefix: "/api" });
app.register(articleRoutes, { prefix: "/api" });
app.register(batchRoutes, { prefix: "/api" });

const start = async () => {
  try {
    await app.listen({ port: 3001, host: "0.0.0.0" });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
