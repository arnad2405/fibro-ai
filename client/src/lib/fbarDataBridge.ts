import type { FbarFormData } from "@shared/schema";

let _pendingFbarData: FbarFormData | null = null;

export function setFbarPreviewData(data: FbarFormData) {
  _pendingFbarData = data;
}

export function consumeFbarPreviewData(): FbarFormData | null {
  const data = _pendingFbarData;
  _pendingFbarData = null;
  return data;
}
