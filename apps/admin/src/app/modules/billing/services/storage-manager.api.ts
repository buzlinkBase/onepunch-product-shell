import httpClient from "@onepunch/core/http/http-client";
import axiosInstance from "@onepunch/core/http/axios.instance";
import { API_PREFIX, buildApiUrl } from "@/core/http/api-url.util";
import type { StorageDeleteRequest } from "../models/api/request/storage-manager-request.model";
import type {
  StorageBreakdownResponse,
  StorageDeletePreviewResponse,
  StorageDeleteResultResponse,
  StoredFilePageResponse,
} from "../models/api/response/storage-manager-response.model";

const ENDPOINT = buildApiUrl(API_PREFIX.hrms, "storage-manager");

/** Billing > Storage: what fills the current company's file storage, and freeing it -- Storage:View / Storage:Manage. */
export const storageManagerApi = {
  getBreakdown(): Promise<StorageBreakdownResponse> {
    return httpClient.getUnwrapped<StorageBreakdownResponse>(
      `${ENDPOINT}/breakdown`,
    );
  },

  getFiles(
    category: string,
    year: number,
    page: number,
    pageSize: number,
    search?: string,
  ): Promise<StoredFilePageResponse> {
    return httpClient.getUnwrapped<StoredFilePageResponse>(
      `${ENDPOINT}/files`,
      {
        params: { category, year, page, pageSize, search: search || undefined },
      },
    );
  },

  /** The content of a file that has no attachment record (signed bills, photos, logos, selfies, unused files). */
  async getFileContent(key: string): Promise<Blob> {
    const { data } = await axiosInstance.get<Blob>(
      `${ENDPOINT}/files/content`,
      {
        params: { key },
        responseType: "blob",
      },
    );
    return data;
  },

  previewDelete(
    payload: StorageDeleteRequest,
  ): Promise<StorageDeletePreviewResponse> {
    return httpClient.postUnwrapped<StorageDeletePreviewResponse>(
      `${ENDPOINT}/delete/preview`,
      payload,
    );
  },

  deleteFiles(
    payload: StorageDeleteRequest,
  ): Promise<StorageDeleteResultResponse> {
    return httpClient.postUnwrapped<StorageDeleteResultResponse>(
      `${ENDPOINT}/delete`,
      payload,
    );
  },
};
