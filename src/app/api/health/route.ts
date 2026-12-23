// Health check for monitoring and deploy verification: GET /api/health
export function GET() {
  return Response.json({ status: "ok" });
}
