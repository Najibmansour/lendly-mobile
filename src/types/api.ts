export interface TosVersion {
  id: string;
  version: number;
  locale: string;
  checksum: string;
  content?: string;
  publishedAt?: string;
}

export interface TosAgreement {
  id: string;
  userId?: string;
  agreedAt: string;
  ipAddress: string;
  userAgent: string;
  tosVersion: TosVersion;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
  role: string;
  createdAt: string;
  acceptedTosId?: string;
  acceptedTos?: TosVersion & {
    isActive: boolean;
    requiresReacceptance: boolean;
  };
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
  categoryId?: string;
  condition: string;
  status?: "ACTIVE" | "INACTIVE" | string;
  tags: string[];
  tagIds?: string[];
  images: string[];
  imageUrl?: string;
  hourlyRate?: number | string;
  dailyRate?: number | string;
  weeklyRate?: number | string;
  city: string;
  latitude: number;
  longitude: number;
  address: string;
  ownerId: string;
  owner?: User;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDetail {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  sortOrder?: number;
}

export interface TagDetail {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder?: number;
}

export interface TaxonomyResponse {
  categories: CategoryDetail[];
  tags: TagDetail[];
}

export interface AvailabilityBlock {
  id: string;
  listingId: string;
  startDate: string; // ISO date string
  endDate: string;
}

export interface AvailabilityCalendarDay {
  date: string;
  available: boolean;
}

export interface AvailabilityCalendar {
  days: AvailabilityCalendarDay[];
}

/** Set when both parties confirm after rental end; server may omit until first confirmation. */
export interface BookingCompletion {
  renterConfirmedAt?: string;
  ownerConfirmedAt?: string;
}

export interface BookingIssue {
  id: string;
  bookingId: string;
  authorId: string;
  message: string;
  category?: string | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  listingId: string;
  renterId: string;
  ownerId: string;
  startAt: string;
  endAt: string;
  expiresAt?: string;
  status: "PENDING" | "CONFIRMED" | "DECLINED" | "CANCELLED" | "COMPLETED";
  paymentStatus?: "UNPAID" | "HOLD" | "PAID" | "FAILED";
  pricingUnit?: string;
  quantity?: number;
  unitRate?: string;
  subtotal?: string;
  depositAmount?: number;
  paymentReference?: string;
  completion?: BookingCompletion;
  listing?: Listing;
  owner?: User;
  renter?: User;
  createdAt?: string;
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
  phone: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
  tosLocale?: string;
}

export interface MyDataResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
    role: "USER" | "ADMIN" | string;
    termsAcceptedAt?: string | null;
    privacyAcceptedAt?: string | null;
    consentVersion?: string | null;
    createdAt: string;
    updatedAt: string;
  };
}

export interface CreateListingDto {
  title: string;
  description: string;
  categoryId: string;
  category?: string;
  condition: string;
  tagIds: string[];
  tags?: string[];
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

export interface BookingPaymentUpdateDto {
  paymentStatus: "UNPAID" | "HOLD" | "PAID" | "FAILED";
  depositAmount?: number;
  paymentReference?: string;
}

/** POST /bookings/:id/complete - server rejects if rental period has not ended. */
export interface CompleteBookingDto {
  party: "renter" | "owner";
}

export interface CreateBookingIssueDto {
  message: string;
  category?: string;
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

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetType: "search" | "category" | "listing";
  targetValue: string;
  image?: string;
}

export interface CategoryItem {
  name: string;
  count: number;
}

export interface Sections {
  banners: Banner[];
  categories: CategoryItem[];
  recentlyAdded: Listing[];
  availableToday: Listing[];
  affordablePicks: Listing[];
  popularThisWeek: Listing[];
}

export interface HomeResponseDto {
  sections: Sections;
}
