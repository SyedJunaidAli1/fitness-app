import { NextResponse } from "next/server";

// The Expo web app runs on a different origin in dev (and on GitHub Pages
// when deployed), so API responses need permissive CORS for this prototype.
// Tighten `Access-Control-Allow-Origin` when a production domain exists.
export const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: corsHeaders });
}

export function preflight(): NextResponse {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export function dbNotConfigured(): NextResponse {
  return json({ error: "Database is not configured" }, 503);
}

export function validationError(error: unknown): NextResponse {
  return json({ error: "Invalid request", details: error }, 400);
}
