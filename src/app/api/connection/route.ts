import { readApiHealth } from "@/features/network/api/server";

export async function GET() {
  const available = await readApiHealth();
  return new Response(null, {
    status: available ? 204 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
