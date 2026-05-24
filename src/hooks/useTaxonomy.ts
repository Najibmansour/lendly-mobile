import { useQuery } from "@tanstack/react-query";
import { getTaxonomy } from "../api/taxonomy";
import { TaxonomyResponse } from "../types/api";

export const useTaxonomy = () =>
  useQuery<TaxonomyResponse, unknown, TaxonomyResponse>({
    queryKey: ["taxonomy"],
    queryFn: getTaxonomy,
    staleTime: 1000 * 60 * 60,
    cacheTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    retry: 1,
  });
