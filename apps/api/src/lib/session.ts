import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";
import type { FastifyReply, FastifyRequest } from "fastify";
import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { env } from "./env.js";

const SESSION_COOKIE_NAME = "rms_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;
const revokedSessionIds = new Set<string>();

export class SessionVerificationError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "SessionVerificationError";
  }
}

type SessionPayload = {
  sub: string;
  jti: string;
};

const shouldUseSecureCookies = () =>
  new URL(env.CLIENT_ORIGIN).protocol === "https:" || process.env.NODE_ENV === "production";

export const registerSession = async (app: FastifyInstance) => {
  await app.register(cookie);
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: {
      cookieName: SESSION_COOKIE_NAME,
      signed: false
    }
  });
};

export const issueSession = (app: FastifyInstance, userId: string) => {
  return app.jwt.sign(
    { sub: userId, jti: randomUUID() },
    {
      expiresIn: SESSION_TTL_SECONDS
    }
  );
};

export const sessionCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
  secure: shouldUseSecureCookies()
});

export const verifySession = async (request: FastifyRequest) => {
  const payload = await request.jwtVerify<SessionPayload>();

  if (!payload.jti || revokedSessionIds.has(payload.jti)) {
    throw new SessionVerificationError();
  }

  return payload;
};

export const revokeSession = (jti: string) => {
  revokedSessionIds.add(jti);
};

export const clearSessionCookie = (reply: FastifyReply) => {
  reply.clearCookie(SESSION_COOKIE_NAME, { path: "/" });
};
