import { LegalDocumentResponse, LegalVersionsResponse } from "../types/legal";
import { apiClient } from "./client";

export const getPrivacyPolicy = async (): Promise<LegalDocumentResponse> => {
  const response = await apiClient.get<LegalDocumentResponse>("/legal/privacy");
  return response.data;
};

export const getTermsOfService = async (): Promise<LegalDocumentResponse> => {
  const response = await apiClient.get<LegalDocumentResponse>("/legal/terms");
  return response.data;
};

export const getDataRetentionPolicy =
  async (): Promise<LegalDocumentResponse> => {
    const response =
      await apiClient.get<LegalDocumentResponse>("/legal/retention");
    return response.data;
  };

export const getLegalVersions = async (): Promise<LegalVersionsResponse> => {
  const response =
    await apiClient.get<LegalVersionsResponse>("/legal/versions");
  return response.data;
};
