import "server-only";
import { apiRequest } from "@/lib/api-client";

export async function readApiHealth(): Promise<boolean> {
  try {
    await apiRequest<void>("/health", { signal: AbortSignal.timeout(3_000) });
    return true;
  } catch {
    return false;
  }
}
