import { CategoryDetail, TagDetail, TaxonomyResponse } from "../types/api";
import { apiClient } from "./client";

export const getTaxonomy = async (): Promise<TaxonomyResponse> => {
  const response = await apiClient.get<TaxonomyResponse>("/taxonomy");
  return response.data;
};

export const getCategories = async (): Promise<CategoryDetail[]> => {
  const response = await apiClient.get<CategoryDetail[]>("/categories");
  return response.data;
};

export const getCategoryBySlug = async (
  slug: string,
): Promise<CategoryDetail> => {
  const response = await apiClient.get<CategoryDetail>(`/categories/${slug}`);
  return response.data;
};

export const getTags = async (): Promise<TagDetail[]> => {
  const response = await apiClient.get<TagDetail[]>("/tags");
  return response.data;
};
