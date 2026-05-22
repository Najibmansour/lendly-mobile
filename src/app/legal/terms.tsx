import { useQuery } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../api/client";
import { getTermsOfService } from "../../api/legal";
import { LegalDocumentView } from "../../components/legal/LegalDocumentView";

export default function TermsOfServiceScreen() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["legal", "terms"],
    queryFn: getTermsOfService,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  return (
    <LegalDocumentView
      title="Terms of Service"
      data={data}
      isLoading={isLoading}
      error={error ? getApiErrorMessage(error) : undefined}
    />
  );
}
