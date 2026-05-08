import {
  Booking,
  BookingIssue,
  BookingPaymentUpdateDto,
  CompleteBookingDto,
  CreateBookingDto,
  CreateBookingIssueDto,
} from "../types/api";
import { apiClient } from "./client";

export const createBooking = async (data: CreateBookingDto): Promise<Booking> => {
  const response = await apiClient.post<Booking>("/bookings", data);
  return response.data;
};

export const getBookings = async (
  role: "renter" | "owner" = "renter",
): Promise<Booking[]> => {
  const response = await apiClient.get<Booking[]>(`/bookings?role=${role}`);
  return response.data;
};

export const getBooking = async (id: string): Promise<Booking> => {
  const response = await apiClient.get<Booking>(`/bookings/${id}`);
  return response.data;
};

export const acceptBooking = async (id: string): Promise<Booking> => {
  debugger;
  const response = await apiClient.post<Booking>(`/bookings/${id}/accept`);

  return response.data;
};

export const declineBooking = async (id: string): Promise<Booking> => {
  const response = await apiClient.post<Booking>(`/bookings/${id}/decline`);
  return response.data;
};

export const cancelBooking = async (id: string): Promise<Booking> => {
  const response = await apiClient.post<Booking>(`/bookings/${id}/cancel`);
  return response.data;
};

/**
 * Records one party’s completion confirmation. Idempotent for the same party.
 * Backend must reject with 400 until `now` is after the booking rental end instant.
 * When both renter and owner have confirmed, `status` becomes `completed`.
 */
export const completeBooking = async (
  id: string,
  data: CompleteBookingDto,
): Promise<Booking> => {
  const response = await apiClient.post<Booking>(`/bookings/${id}/complete`, data);
  return response.data;
};

export const getBookingIssues = async (bookingId: string): Promise<BookingIssue[]> => {
  const response = await apiClient.get<BookingIssue[]>(
    `/bookings/${bookingId}/issues`,
  );
  return response.data;
};

export const createBookingIssue = async (
  bookingId: string,
  data: CreateBookingIssueDto,
): Promise<BookingIssue> => {
  const response = await apiClient.post<BookingIssue>(
    `/bookings/${bookingId}/issues`,
    data,
  );
  return response.data;
};

export const updateBookingPayment = async (
  bookingId: string,
  data: BookingPaymentUpdateDto,
): Promise<Booking> => {
  const response = await apiClient.post<Booking>(
    `/bookings/${bookingId}/payment`,
    data,
  );
  return response.data;
};
