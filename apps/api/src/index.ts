import Fastify from "fastify";
import cors from "@fastify/cors";
import authPlugin from "./plugins/auth.js";
import { keywordRoutes } from "./routes/keywords.js";
import { articleRoutes } from "./routes/articles.js";

const app = Fastify({ logger: true });

app.register(cors, {
  origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
});

app.register(authPlugin);

app.get("/health", async () => ({ status: "ok" }));

app.register(keywordRoutes, { prefix: "/api" });
app.register(articleRoutes, { prefix: "/api" });

const start = async () => {
  try {
    await app.listen({ port: 3001, host: "0.0.0.0" });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
