import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import fp from "fastify-plugin";

async function authPlugin(app: FastifyInstance) {
  const adminToken = process.env.ADMIN_TOKEN;
  if (!adminToken) {
    app.log.warn("ADMIN_TOKEN is not set — all API requests will be rejected");
  }

  app.decorate(
    "authenticate",
    async function (req: FastifyRequest, reply: FastifyReply) {
      const auth = req.headers["authorization"];
      if (!auth || auth !== `Bearer ${adminToken}`) {
        reply.status(401).send({ error: "Unauthorized" });
      }
    }
  );
}

export default fp(authPlugin);
