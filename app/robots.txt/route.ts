export async function GET() {
  const body = [
    "User-agent: *",
    "Allow: /",
    "Sitemap: https://ai-washer.akashpattnaik.dev/sitemap.xml",
    "Host: ai-washer.akashpattnaik.dev",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
