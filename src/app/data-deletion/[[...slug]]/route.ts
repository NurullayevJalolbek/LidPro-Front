import { publicDocument } from "@/features/privacy/api/public";

export async function GET(request: Request, context: { params: Promise<{ slug?: string[] }> }) {
  return publicDocument(request, "data-deletion", (await context.params).slug);
}
