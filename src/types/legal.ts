export interface LegalDocumentResponse {
  filename?: string;
  version?: string | number | null;
  content?: string | null;
}

export interface LegalVersionsResponse {
  privacyVersion?: string | number | null;
  termsVersion?: string | number | null;
  retentionVersion?: string | number | null;
}
