export async function GET() {
  const body = `/* TEAM */
Developer: Akash Pattnaik
Site: https://ai-washer.akashpattnaik.dev/
Contact: https://www.akashpattnaik.dev/

/* TECHNOLOGY */
Framework: Next.js (App Router)
UI: shadcn/ui, Tailwind CSS
Package Manager: bun

/* THANKS */
Built with ☕\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
