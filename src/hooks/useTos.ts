import { useQuery } from "@tanstack/react-query";
import { getLatestTosAgreement } from "../api/users";
import { TosAgreement } from "../types/api";

export const useLatestTosAgreement = (enabled: boolean = true) => {
  return useQuery<TosAgreement>({
    queryKey: ["tos", "latest-agreement"],
    queryFn: getLatestTosAgreement,
    enabled,
    retry: false, // Don't retry if it fails (e.g., 404 if none exists)
  });
};
