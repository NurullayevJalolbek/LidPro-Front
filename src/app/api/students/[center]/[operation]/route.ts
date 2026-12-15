import { getSessionToken } from "@/features/auth/api/session";
import { studentPath } from "@/features/students/api/client";
import { queryString } from "@/features/students/api/query";
import { filtersSchema, positiveId } from "@/features/students/schemas";
import { ApiError, apiResponse } from "@/lib/api-client";

type Context = { params: Promise<{ center: string; operation: string }> };
const maxFile = 5 * 1024 * 1024;

async function relay(request: Request, { params }: Context, upload: boolean) {
  const { center, operation } = await params;
  if (!/^\d+$/.test(center) || !positiveId.safeParse(Number(center)).success ||
    (upload ? operation !== "import" : operation !== "template" && operation !== "export")) {
    return Response.json({ message: "Manzil topilmadi." }, { status: 404 });
  }
  const token = await getSessionToken();
  if (!token) return Response.json({ message: "Qayta tizimga kiring." }, { status: 401 });
  let body: FormData | undefined;
  if (upload) {
    if (request.headers.get("sec-fetch-site") === "cross-site") return Response.json({ message: "Ruxsat yo‘q." }, { status: 403 });
    const contentLength = Number(request.headers.get("content-length"));
    if (contentLength > maxFile + 65_536) return Response.json({ message: "Fayl 5 MB dan oshmasligi kerak." }, { status: 422 });
    body = await request.formData().catch(() => undefined);
    const file = body?.get("file");
    if (!(file instanceof File) || file.size === 0 || file.size > maxFile) {
      return Response.json({ message: "5 MB gacha XLSX fayl tanlang." }, { status: 422 });
    }
  }
  const filters = filtersSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!filters.success) return Response.json({ message: "Filtrlarni tekshiring." }, { status: 422 });
  try {
    const upstream = await apiResponse(studentPath(Number(center)) + "/" + operation + queryString(filters.data),
      { token, method: upload ? "POST" : "GET", body, signal: AbortSignal.timeout(120_000) });
    const headers = new Headers({ "Cache-Control": "private, no-store" });
    for (const key of ["Content-Type", "Content-Disposition"]) {
      const value = upstream.headers.get(key);
      if (value) headers.set(key, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch (error) {
    if (error instanceof ApiError) return Response.json({
      message: error.status === 403 ? "Excel amali uchun ruxsatingiz yo‘q." : error.status === 422 ? "Excel faylini tekshiring." : "So‘rov bajarilmadi.",
      errors: error.errors,
    }, { status: error.status });
    return Response.json({ message: "CRM serveri bilan aloqa o‘rnatilmadi." }, { status: 503 });
  }
}

export async function GET(request: Request, context: Context) { return relay(request, context, false); }
export async function POST(request: Request, context: Context) { return relay(request, context, true); }
