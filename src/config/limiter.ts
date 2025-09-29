import { rateLimit } from "express-rate-limit";

export const limiter = rateLimit({
  windowMs: 60 * 1000,
  limit: process.env.NODE_ENV === "production" ? 5 : 100, //SI ES AMBIENTE PRODUCCION AGREGA 5, SINO AGREGA 100.
  message: { error: "Has alcanzado el limite de peticiones" },
});
