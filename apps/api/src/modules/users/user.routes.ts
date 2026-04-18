import { userProfileReviewsSchema } from "@ratemystocks/contracts";
import type { FastifyInstance } from "fastify";
import {
  SessionVerificationError,
  verifySession
} from "../../lib/session.js";

export const registerUserRoutes = async (app: FastifyInstance) => {
  app.get("/api/users/me/reviews", async (request, reply) => {
    try {
      const session = await verifySession(request);
      const reviews = await app.repositories.users.listReviews(session.sub);

      return userProfileReviewsSchema.parse(reviews);
    } catch (error) {
      if (error instanceof SessionVerificationError) {
        return reply.code(401).send({ message: "Unauthorized" });
      }

      throw error;
    }
  });
};
