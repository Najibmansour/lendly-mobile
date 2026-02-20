import { Quote, QuoteDto } from '../types/api';
import { apiClient } from './client';

export const createQuote = async (data: QuoteDto): Promise<Quote> => {
  const response = await apiClient.post<Quote>('/quotes', data);
  return response.data;
};
