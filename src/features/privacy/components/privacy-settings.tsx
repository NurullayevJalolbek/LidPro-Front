import { FailureNotice } from "@/features/management/components/form-controls";
import { getPolicy } from "../api/client";
import { PrivacyEditor } from "./privacy-editor";

export async function PrivacySettings({ center }: { center: number | null }) {
  const result = await getPolicy(center);
  return result.ok
    ? <PrivacyEditor key={center ?? "global"} center={center} initial={result.data} />
    : <FailureNotice failure={result} />;
}
