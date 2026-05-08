import { TosAgreement, UpdateUserDto, User } from "../types/api";
import { apiClient } from "./client";

export const updateUser = async (data: UpdateUserDto): Promise<User> => {
  const response = await apiClient.patch<User>("/users/me", data);
  return response.data;
};

export const getUser = async (id: string): Promise<User> => {
  const response = await apiClient.get<User>(`/users/${id}`);
  return response.data;
};

export const getLatestTosAgreement = async (): Promise<TosAgreement> => {
  const response = await apiClient.get<TosAgreement>("/users/me/tos-agreement-latest");
  return response.data;
};

export const getTosAgreements = async (userId: string): Promise<TosAgreement[]> => {
  const response = await apiClient.get<TosAgreement[]>(`/users/${userId}/tos-agreements`);
  return response.data;
};
