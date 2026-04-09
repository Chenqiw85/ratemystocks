import { sessionUserSchema } from "@ratemystocks/contracts";
import type { FastifyInstance, FastifyReply } from "fastify";
import {
  clearSessionCookie,
  issueSession,
  revokeSession,
  sessionCookieOptions,
  SessionVerificationError,
  verifySession
} from "../../lib/session.js";
import { AuthError, createAuthService } from "./auth.service.js";

const sendAuthError = (reply: FastifyReply, error: unknown) => {
  if (error instanceof AuthError) {
    return reply.code(error.statusCode).send({ message: error.message });
  }

  throw error;
};

export const registerAuthRoutes = async (app: FastifyInstance) => {
  const authService = createAuthService(app.repositories);

  app.post("/api/auth/signup", async (request, reply) => {
    try {
      const user = await authService.signup(request.body);
      const token = issueSession(app, user.id);

      reply.setCookie("rms_session", token, sessionCookieOptions());
      reply.code(201);
      return sessionUserSchema.parse(user);
    } catch (error) {
      return sendAuthError(reply, error);
    }
  });

  app.post("/api/auth/login", async (request, reply) => {
    try {
      const user = await authService.login(request.body);
      const token = issueSession(app, user.id);

      reply.setCookie("rms_session", token, sessionCookieOptions());
      return sessionUserSchema.parse(user);
    } catch (error) {
      return sendAuthError(reply, error);
    }
  });

  app.get("/api/auth/me", async (request, reply) => {
    try {
      const payload = await verifySession(request);
      const user = await authService.me(payload.sub);

      if (!user) {
        return reply.code(401).send({ message: "Unauthorized" });
      }

      return sessionUserSchema.parse(user);
    } catch (error) {
      if (error instanceof SessionVerificationError) {
        return reply.code(401).send({ message: "Unauthorized" });
      }

      throw error;
    }
  });

  app.post("/api/auth/logout", async (request, reply) => {
    try {
      const session = await verifySession(request);
      revokeSession(session.jti);
    } catch (error) {
      if (!(error instanceof SessionVerificationError)) {
        throw error;
      }
    } finally {
      clearSessionCookie(reply);
    }

    return reply.code(204).send();
  });
};
