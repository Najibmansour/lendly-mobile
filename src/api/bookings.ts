import { Booking, CreateBookingDto } from '../types/api';
import { apiClient } from './client';

export const createBooking = async (data: CreateBookingDto): Promise<Booking> => {
  const response = await apiClient.post<Booking>('/bookings', data);
  return response.data;
};

export const getBookings = async (role: 'renter' | 'owner' = 'renter'): Promise<Booking[]> => {
  const response = await apiClient.get<Booking[]>(`/bookings?role=${role}`);
  return response.data;
};

export const getBooking = async (id: string): Promise<Booking> => {
  const response = await apiClient.get<Booking>(`/bookings/${id}`);
  return response.data;
};

export const acceptBooking = async (id: string): Promise<Booking> => {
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
