export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  role: "user" | "admin";
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user?: User;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  pricePerDay: number;
  category: string;
  condition: string;
  tags: string[];
  images: string[];
  imageUrl?: string;
  hourlyRate?: number;
  dailyRate?: number;
  weeklyRate?: number;
  city: string;
  latitude: number;
  longitude: number;
  address: string;
  ownerId: string;
  owner?: User;
  createdAt: string;
  updatedAt: string;
}

export interface AvailabilityBlock {
  id: string;
  listingId: string;
  startDate: string; // ISO date string
  endDate: string;
}

export interface Booking {
  id: string;
  listingId: string;
  renterId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: "pending" | "confirmed" | "rejected" | "cancelled" | "completed";
  listing?: Listing;
  renter?: User;
  createdAt: string;
}

export interface Quote {
  listingId: string;
  startAt: string;
  endAt: string;
  totalPrice: number;
  days: number;
  serviceFee: number;
}

// Request DTOs
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface CreateListingDto {
  title: string;
  description: string;
  category: string;
  condition: string;
  tags: string[];
  city: string;
  images: string[];
  imageUrl?: string;
  hourlyRate?: number;
  dailyRate?: number;
  weeklyRate?: number;
  latitude: number;
  longitude: number;
  address: string;
}

export interface UpdateListingDto extends Partial<CreateListingDto> {}

export interface ListingFilters {
  search?: string;
  category?: string;
  city?: string;
  page?: number;
  limit?: number;
  sort?: "newest" | "price";
}

export interface CreateBookingDto {
  listingId: string;
  startAt: string;
  endAt: string;
  unitPreference?: "AUTO" | "HOUR" | "DAY" | "WEEK" | "MONTH";
}

export interface CreateQuoteDto {
  listingId: string;
  startAt: string;
  endAt: string;
  unitPreference?: "AUTO" | "HOUR" | "DAY" | "WEEK" | "MONTH";
}

export interface AvailabilityBlockDto {
  startDate: string;
  endDate: string;
}

export interface UpdateUserDto extends Partial<
  Pick<User, "firstName" | "lastName">
> {}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}
