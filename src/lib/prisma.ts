import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getPrisma(env?: { DB?: any }): Promise<PrismaClient> {
  if (env?.DB) {
    const { PrismaD1 } = await import("@prisma/adapter-d1");
    const adapter = new PrismaD1(env.DB);
    return new PrismaClient({ adapter });
  }
  global.__prisma ??= new PrismaClient({ log: ["error"] });
  return global.__prisma;
}
