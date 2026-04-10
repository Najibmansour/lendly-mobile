import { CreateQuoteDto, Quote } from "../types/api";
import { apiClient } from "./client";

export const createQuote = async (data: CreateQuoteDto): Promise<Quote> => {
  const response = await apiClient.post<Quote>("/quotes", data);
  return response.data;
};
