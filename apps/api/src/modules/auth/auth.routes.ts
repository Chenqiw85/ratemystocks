import { sessionUserSchema } from "@ratemystocks/contracts";
import type { FastifyInstance } from "fastify";
import { issueSession } from "../../lib/session.js";
import { createAuthService } from "./auth.service.js";

export const registerAuthRoutes = async (app: FastifyInstance) => {
  const authService = createAuthService(app.repositories);

  app.post("/api/auth/signup", async (request, reply) => {
    const user = await authService.signup(request.body);
    const token = issueSession(app, user.id);

    reply.setCookie("rms_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/"
    });

    reply.code(201);
    return sessionUserSchema.parse(user);
  });

  app.post("/api/auth/login", async (request, reply) => {
    const user = await authService.login(request.body);
    const token = issueSession(app, user.id);

    reply.setCookie("rms_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/"
    });

    return sessionUserSchema.parse(user);
  });

  app.get("/api/auth/me", async (request, reply) => {
    try {
      const payload = await request.jwtVerify<{ sub: string }>();
      const user = await authService.me(payload.sub);

      if (!user) {
        return reply.code(401).send({ message: "Unauthorized" });
      }

      return sessionUserSchema.parse(user);
    } catch {
      return reply.code(401).send({ message: "Unauthorized" });
    }
  });

  app.post("/api/auth/logout", async (_request, reply) => {
    reply.clearCookie("rms_session", { path: "/" });
    return reply.code(204).send();
  });
};
