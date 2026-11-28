import { db } from "@/lib/db";

/** A picture kept in the database (the blog's), served with a long cache: a name never changes what it holds. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const row = await (await db())
    .prepare("SELECT type, data FROM media WHERE name = ?")
    .bind(name)
    .first<{ type: string; data: string }>();
  if (row === null) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(row.data, "base64"), {
    headers: { "Content-Type": row.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
