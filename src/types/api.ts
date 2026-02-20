export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  pricePerDay: number;
  category: string;
  images: string[];
  city: string;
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
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
  listing?: Listing;
  renter?: User;
  createdAt: string;
}

export interface Quote {
  listingId: string;
  startDate: string;
  endDate: string;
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
  pricePerDay: number;
  category: string;
  images: string[];
  city: string;
}

export interface UpdateListingDto extends Partial<CreateListingDto> { }

export interface ListingFilters {
  search?: string;
  category?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export interface CreateBookingDto {
  listingId: string;
  startDate: string;
  endDate: string;
}

export interface QuoteDto {
  listingId: string;
  startDate: string;
  endDate: string;
}

export interface AvailabilityBlockDto {
  startDate: string;
  endDate: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
  };
}
