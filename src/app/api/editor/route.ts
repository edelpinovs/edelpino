import { editorEnabled, savePublished } from "@/lib/pages";

// Saves what the visual editor publishes into content/. Only while developing locally:
// in production this route answers 404 and never writes files.
export async function POST(request: Request) {
  if (!editorEnabled()) return new Response("Not found", { status: 404 });
  try {
    const body = (await request.json()) as { page?: unknown; lang?: unknown; data?: unknown };
    const files = savePublished({ page: body.page, lang: body.lang, data: body.data });
    return Response.json({ saved: files.map((f) => f.slice(process.cwd().length + 1)) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "invalid request";
    return Response.json({ error: message }, { status: 400 });
  }
}
