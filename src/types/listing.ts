export interface ListingFormData {
  // Step 1: Basic Info
  title: string;
  description: string;
  category: string;
  condition: string;
  tags: string[];

  // Step 2: Pricing
  pricing: {
    hourly: { enabled: boolean; rate: number | null };
    daily: { enabled: boolean; rate: number | null };
    weekly: { enabled: boolean; rate: number | null };
  };

  // Step 3: Photos
  images: UploadedImage[];

  // Step 4: Location
  location: {
    country: string;
    city: string;
    area?: string | null;
    latitude: number;
    longitude: number;
    address?: string;
  } | null;
}

export interface UploadedImage {
  id: string;
  uri: string;
  url?: string; // After upload
  uploading?: boolean;
  error?: string;
  fileType?: string;
  fileName?: string;
}

export type ListingStep = 1 | 2 | 3 | 4 | 5;

export const CATEGORIES = [
  "Electronics",
  "Tools",
  "Vehicles",
  "Sports & Recreation",
  "Home & Garden",
  "Clothing",
  "Books",
  "Other",
] as const;

export const CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor"] as const;

export const TAGS = [
  "Professional",
  "Heavy Duty",
  "Compact",
  "Portable",
  "Eco-friendly",
  "Vintage",
  "Luxury",
] as const;
