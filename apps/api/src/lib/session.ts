import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";
import type { FastifyInstance } from "fastify";
import { env } from "./env.js";

export const registerSession = async (app: FastifyInstance) => {
  await app.register(cookie);
  await app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: {
      cookieName: "rms_session",
      signed: false
    }
  });
};

export const issueSession = (app: FastifyInstance, userId: string) => {
  return app.jwt.sign({ sub: userId });
};
