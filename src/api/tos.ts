import { TosVersion } from '../types/api';
import { apiClient } from './client';

export const getTosCurrent = async (locale: string = 'en'): Promise<TosVersion> => {
  const response = await apiClient.get<TosVersion>(`/tos/current?locale=${locale}`);
  return response.data;
};

export const getTosByVersion = async (version: number, locale: string = 'en'): Promise<TosVersion> => {
  const response = await apiClient.get<TosVersion>(`/tos/${version}?locale=${locale}`);
  return response.data;
};

export const createTos = async (data: { content: string; locale: string }): Promise<TosVersion> => {
  const response = await apiClient.post<TosVersion>('/tos', data);
  return response.data;
};
