import type { HealthPlugin, ParsedRecord, SyncResult } from "../types";

// Withings OAuth2 plugin - requires WITHINGS_CLIENT_ID and WITHINGS_CLIENT_SECRET env vars
const WITHINGS_AUTH_URL = "https://account.withings.com/oauth2_user/authorize2";
const WITHINGS_TOKEN_URL = "https://wbsapi.withings.net/v2/oauth2";
const WITHINGS_MEASURE_URL = "https://wbsapi.withings.net/measure";

export const withingsPlugin: HealthPlugin = {
  id: "withings",
  name: "Withings",
  description: "Connect to Withings for weight, heart rate, sleep, and activity data",
  icon: "Watch",
  type: "oauth2",

  getAuthUrl() {
    const clientId = process.env.WITHINGS_CLIENT_ID;
    if (!clientId) throw new Error("WITHINGS_CLIENT_ID not configured");

    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/integrations/withings/callback`;
    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "user.metrics,user.activity",
      state: crypto.randomUUID(),
    });

    return `${WITHINGS_AUTH_URL}?${params}`;
  },

  async handleCallback(code: string) {
    const clientId = process.env.WITHINGS_CLIENT_ID!;
    const clientSecret = process.env.WITHINGS_CLIENT_SECRET!;
    const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/integrations/withings/callback`;

    const response = await fetch(WITHINGS_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        action: "requesttoken",
        grant_type: "authorization_code",
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: redirectUri,
      }),
    });

    const data = await response.json();
    if (data.status !== 0) throw new Error(`Withings token error: ${data.error}`);

    const body = data.body;
    return {
      accessToken: body.access_token,
      refreshToken: body.refresh_token,
      expiresAt: new Date(Date.now() + body.expires_in * 1000).toISOString(),
    };
  },

  async refreshAccessToken(refreshToken: string) {
    const clientId = process.env.WITHINGS_CLIENT_ID!;
    const clientSecret = process.env.WITHINGS_CLIENT_SECRET!;

    const response = await fetch(WITHINGS_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        action: "requesttoken",
        grant_type: "refresh_token",
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
      }),
    });

    const data = await response.json();
    if (data.status !== 0) throw new Error(`Withings refresh error: ${data.error}`);

    const body = data.body;
    return {
      accessToken: body.access_token,
      refreshToken: body.refresh_token,
      expiresAt: new Date(Date.now() + body.expires_in * 1000).toISOString(),
    };
  },

  async sync(accessToken: string): Promise<SyncResult> {
    const records: ParsedRecord[] = [];
    const errors: string[] = [];

    // Fetch body measurements (weight, body fat, etc.)
    try {
      const measResponse = await fetch(WITHINGS_MEASURE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${accessToken}`,
        },
        body: new URLSearchParams({
          action: "getmeas",
          meastype: "1,6,8", // weight, fat ratio, fat mass
          category: "1",
          lastupdate: Math.floor(Date.now() / 1000 - 30 * 86400).toString(),
        }),
      });

      const measData = await measResponse.json();
      if (measData.status === 0 && measData.body?.measuregrps) {
        for (const grp of measData.body.measuregrps) {
          const date = new Date(grp.date * 1000).toISOString().split("T")[0];
          for (const measure of grp.measures) {
            const value = measure.value * Math.pow(10, measure.unit);
            const slug = withingsMeasureTypeToSlug(measure.type);
            if (slug) {
              records.push({
                attributeSlug: slug,
                date,
                value: Math.round(value * 10) / 10,
                source: "withings",
              });
            }
          }
        }
      }
    } catch (e) {
      errors.push(`Measurement fetch failed: ${e instanceof Error ? e.message : String(e)}`);
    }

    return { records, errors };
  },
};

function withingsMeasureTypeToSlug(type: number): string | null {
  switch (type) {
    case 1: return "weight";
    case 6: return "body-fat";
    case 11: return "resting-heart-rate";
    case 35: return "bp-systolic";
    case 36: return "bp-diastolic";
    default: return null;
  }
}
