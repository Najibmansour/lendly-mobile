import { useQuery } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../api/client";
import { getDataRetentionPolicy } from "../../api/legal";
import { LegalDocumentView } from "../../components/legal/LegalDocumentView";

export default function DataRetentionPolicyScreen() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["legal", "retention"],
    queryFn: getDataRetentionPolicy,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  return (
    <LegalDocumentView
      title="Data Retention Policy"
      data={data}
      isLoading={isLoading}
      error={error ? getApiErrorMessage(error) : undefined}
    />
  );
}
