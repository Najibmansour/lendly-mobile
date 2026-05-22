import {
  AvailabilityBlock,
  AvailabilityBlockDto,
  AvailabilityCalendar,
  CreateListingDto,
  HomeResponseDto,
  Listing,
  ListingFilters,
  PaginatedResponse,
  Sections,
  UpdateListingDto,
} from "../types/api";
import { apiClient } from "./client";

type HomeApiResponse = HomeResponseDto | Sections;

export const getHome = async (
  city: string,
  limitPerSection?: number,
): Promise<HomeResponseDto> => {
  const params = new URLSearchParams();
  params.append("city", city);
  if (limitPerSection)
    params.append("limitPerSection", limitPerSection.toString());

  const response = await apiClient.get<HomeApiResponse>(
    `/home?${params.toString()}`,
  );

  const homeData = response.data;
  if (typeof homeData === "object" && homeData && "sections" in homeData) {
    return homeData;
  }

  return { sections: homeData };
};

export const getListings = async (
  filters: ListingFilters,
): Promise<PaginatedResponse<Listing>> => {
  const params = new URLSearchParams();
  if (filters.search) params.append("search", filters.search);
  if (filters.category) params.append("category", filters.category);
  if (filters.city) params.append("city", filters.city);
  if (filters.sort) params.append("sort", filters.sort);
  if (filters.page) params.append("page", filters.page.toString());
  if (filters.limit) params.append("limit", filters.limit.toString());

  const response = await apiClient.get<PaginatedResponse<Listing>>(
    `/listings?${params.toString()}`,
  );
  return response.data;
};

export const getListing = async (id: string): Promise<Listing> => {
  const response = await apiClient.get<Listing>(`/listings/${id}`);
  return response.data;
};

export const createListing = async (
  data: CreateListingDto,
): Promise<Listing> => {
  const response = await apiClient.post<Listing>("/listings", data);

  return response.data;
};

export const updateListing = async (
  id: string,
  data: UpdateListingDto,
): Promise<Listing> => {
  const response = await apiClient.patch<Listing>(`/listings/${id}`, data);
  return response.data;
};

export const deleteListing = async (id: string): Promise<void> => {
  await apiClient.delete(`/listings/${id}`);
};

// Availability
export const getAvailability = async (
  id: string,
): Promise<AvailabilityBlock[]> => {
  const response = await apiClient.get<AvailabilityBlock[]>(
    `/listings/${id}/availability`,
  );
  return response.data;
};

export const getAvailabilityCalendar = async (
  id: string,
  startAt: string,
  endAt: string,
): Promise<AvailabilityCalendar> => {
  const response = await apiClient.get<AvailabilityCalendar>(
    `/listings/${id}/availability/calendar`,
    {
      params: { startAt, endAt },
    },
  );
  return response.data;
};

export const addAvailabilityBlock = async (
  id: string,
  data: AvailabilityBlockDto,
): Promise<AvailabilityBlock> => {
  const response = await apiClient.post<AvailabilityBlock>(
    `/listings/${id}/availability/blocks`,
    data,
  );
  return response.data;
};

export const removeAvailabilityBlock = async (
  id: string,
  blockId: string,
): Promise<void> => {
  await apiClient.delete(`/listings/${id}/availability/blocks/${blockId}`);
};

export type UploadUrlRequest = {
  fileType: "image" | "video" | "document";
  extension?: string;
  folder?: string;
};

export type UploadUrlResponse = {
  signedUrl: string;
  publicUrl: string;
  key: string;
};

export const getUploadUrl = async ({
  fileType,
  extension,
  folder,
}: UploadUrlRequest): Promise<UploadUrlResponse> => {
  console.debug("[Listings API] getUploadUrl request", {
    fileType,
    extension,
    folder,
  });
  try {
    const response = await apiClient.post<UploadUrlResponse>(
      "/api/upload-url",
      {
        fileType,
        extension,
        folder,
      },
    );

    console.debug("[Listings API] getUploadUrl response", response.data);
    return response.data;
  } catch (error) {
    console.error("[Listings API] getUploadUrl error", error);
    throw error;
  }
};
