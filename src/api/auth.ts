import { AuthResponse, LoginDto, RegisterDto, User } from '../types/api';
import { apiClient } from './client';
import * as SecureStore from 'expo-secure-store';

export const login = async (data: LoginDto): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/login', data);
  return response.data;
};

export const register = async (data: RegisterDto): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/register', data);
  return response.data;
};

export const logout = async (): Promise<void> => {
  // Logout requires the refresh token in the body per backend API.
  const refreshToken = await SecureStore.getItemAsync('refreshToken');
  await apiClient.post('/auth/logout', { refreshToken });
};

export const getMe = async (): Promise<User> => {
  const response = await apiClient.get<User>('/auth/me');
  return response.data;
};

export const refresh = async (refreshToken: string): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/refresh', { refreshToken });
  return response.data;
};
