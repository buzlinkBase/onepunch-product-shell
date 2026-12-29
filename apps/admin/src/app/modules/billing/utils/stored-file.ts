import { attachmentApi } from "@/shared/services/attachment.api";
import { openAttachment } from "@/shared/components/attachment-upload/open-attachment";
import { storageManagerApi } from "../services/storage-manager.api";
import type { StoredFileResponse } from "../models/api/response/storage-manager-response.model";

/** An attachment is read through its own record; every other file through the storage screen. */
function contentOf(file: StoredFileResponse): Promise<Blob> {
  return file.attachmentId
    ? attachmentApi.download(file.attachmentId)
    : storageManagerApi.getFileContent(file.key);
}

/** Opens the file in a new tab, opened inside the click so the browser doesn't block it. */
export async function viewStoredFile(file: StoredFileResponse): Promise<void> {
  if (file.attachmentId) return openAttachment(file.attachmentId);
  const tab = window.open("", "_blank");
  try {
    const url = URL.createObjectURL(
      await storageManagerApi.getFileContent(file.key),
    );
    if (tab) tab.location.href = url;
    else window.location.href = url;
  } catch (err) {
    tab?.close();
    throw err;
  }
}

/** Saves the file under its own name. */
export async function downloadStoredFile(
  file: StoredFileResponse,
): Promise<void> {
  const url = URL.createObjectURL(await contentOf(file));
  const link = document.createElement("a");
  link.href = url;
  link.download = file.fileName;
  link.click();
  URL.revokeObjectURL(url);
}
