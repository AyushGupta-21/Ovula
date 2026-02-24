import { PrismaClient } from "@prisma/client";
import { logger } from "../server.js";

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: [
      { emit: "event", level: "query" },
      { emit: "event", level: "error" },
      { emit: "event", level: "warn" },
    ],
  });

prisma.$on("error", (e) => logger?.error({ source: "prisma", ...e }));
prisma.$on("warn",  (e) => logger?.warn({ source: "prisma", ...e }));

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
