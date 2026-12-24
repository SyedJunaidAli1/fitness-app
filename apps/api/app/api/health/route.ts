import { healthResponseSchema } from "@fitness/shared";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/src/lib/env";

export function GET() {
  const body = healthResponseSchema.parse({
    status: "ok",
    service: "fitness-api",
    db: isDatabaseConfigured() ? "configured" : "not-configured",
    timestamp: new Date().toISOString(),
  });
  return NextResponse.json(body);
}
