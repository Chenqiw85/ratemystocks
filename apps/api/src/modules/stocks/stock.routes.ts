import type { FastifyInstance, FastifyReply } from "fastify";
import { stockSearchQuerySchema } from "@ratemystocks/contracts";
import { ZodError } from "zod";
import { createStockService } from "./stock.service.js";

const sendBadRequest = (reply: FastifyReply, error: unknown) => {
  if (error instanceof ZodError) {
    return reply.code(400).send({ message: "Invalid query" });
  }

  throw error;
};

export const registerStockRoutes = async (app: FastifyInstance) => {
  const stockService = createStockService(app.repositories);

  app.get("/api/home", async () => stockService.listHome());

  app.get("/api/stocks/search", async (request, reply) => {
    let query: string;

    try {
      ({ q: query } = stockSearchQuerySchema.parse(request.query));
    } catch (error) {
      return sendBadRequest(reply, error);
    }

    return stockService.search(query);
  });

  app.get("/api/stocks/:ticker", async (request, reply) => {
    try {
      return await stockService.detail((request.params as { ticker: string }).ticker);
    } catch (error) {
      if (error instanceof Error && error.message === "Stock not found") {
        return reply.code(404).send({ message: "Stock not found" });
      }

      throw error;
    }
  });
};
