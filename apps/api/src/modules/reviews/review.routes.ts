import type { FastifyInstance, FastifyReply } from "fastify";
import { ZodError } from "zod";
import {
  SessionVerificationError,
  verifySession
} from "../../lib/session.js";
import { createReviewService, ReviewError } from "./review.service.js";

const sendReviewError = (reply: FastifyReply, error: unknown) => {
  if (error instanceof SessionVerificationError) {
    return reply.code(401).send({ message: "Unauthorized" });
  }

  if (error instanceof ZodError) {
    return reply.code(400).send({ message: "Invalid review" });
  }

  if (error instanceof ReviewError) {
    return reply.code(error.statusCode).send({ message: error.message });
  }

  throw error;
};

export const registerReviewRoutes = async (app: FastifyInstance) => {
  const reviewService = createReviewService(app.repositories);

  app.put("/api/stocks/:ticker/review", async (request, reply) => {
    try {
      const session = await verifySession(request);

      return await reviewService.upsertReview(
        session.sub,
        (request.params as { ticker: string }).ticker,
        request.body
      );
    } catch (error) {
      return sendReviewError(reply, error);
    }
  });
};
