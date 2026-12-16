import { ApiError, apiResponse } from "@/lib/api-client";
import type { DocumentName } from "../types";

export async function publicDocument(request: Request, document: DocumentName, slug?: string[]) {
  if (slug && (slug.length !== 1 || !/^[a-z0-9-]{1,80}$/.test(slug[0]))) {
    return new Response(null, { status: 404 });
  }
  const lang = new URL(request.url).searchParams.get("lang") || "uz";
  const path = "/public/" + document + (slug ? "/" + slug[0] : "");
  try {
    const response = await apiResponse(path + "?lang=" + encodeURIComponent(lang));
    return new Response(response.body, { headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": response.headers.get("Content-Security-Policy") || "default-src 'none'; style-src 'unsafe-inline'",
    } });
  } catch (error) {
    return new Response(null, { status: error instanceof ApiError && error.status === 404 ? 404 : 503 });
  }
}
