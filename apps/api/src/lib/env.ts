import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
});

export function getEnv() {
  return envSchema.parse(process.env);
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getEnv().DATABASE_URL);
}
