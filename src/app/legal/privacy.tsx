import { useQuery } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../api/client";
import { getPrivacyPolicy } from "../../api/legal";
import { LegalDocumentView } from "../../components/legal/LegalDocumentView";

export default function PrivacyPolicyScreen() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["legal", "privacy"],
    queryFn: getPrivacyPolicy,
    staleTime: 1000 * 60 * 10,
    retry: 1,
  });

  return (
    <LegalDocumentView
      title="Privacy Policy"
      data={data}
      isLoading={isLoading}
      error={error ? getApiErrorMessage(error) : undefined}
    />
  );
}
