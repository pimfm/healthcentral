export interface HealthPlugin {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: "oauth2" | "file-import";

  // OAuth2 plugins
  getAuthUrl?: () => string;
  handleCallback?: (code: string) => Promise<{ accessToken: string; refreshToken: string; expiresAt: string }>;
  sync?: (accessToken: string) => Promise<SyncResult>;
  refreshAccessToken?: (refreshToken: string) => Promise<{ accessToken: string; refreshToken: string; expiresAt: string }>;

  // File import plugins
  acceptedFileTypes?: string[];
  parseFile?: (content: string | ArrayBuffer) => Promise<ParsedRecord[]>;
}

export interface SyncResult {
  records: ParsedRecord[];
  errors: string[];
}

export interface ParsedRecord {
  attributeSlug: string;
  date: string; // YYYY-MM-DD
  value: number;
  source: string;
}
