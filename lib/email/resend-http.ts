/** Resend rejects API calls without a User-Agent (403 / error 1010). */
export const RESEND_HTTP_USER_AGENT = "VenSai-CRM/1.0 (+https://mail.hctpl.net)";

export function resendApiHeaders(apiKey: string): HeadersInit {
  return {
    Authorization: `Bearer ${apiKey}`,
    "User-Agent": RESEND_HTTP_USER_AGENT,
    Accept: "application/json",
  };
}