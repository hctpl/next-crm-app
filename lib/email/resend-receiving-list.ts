import { getResendApiKey } from "@/lib/resend";
import { resendApiHeaders } from "@/lib/email/resend-http";

export type ResendReceivedListItem = {
  id: string;
  to?: string[];
  cc?: string[];
  bcc?: string[];
  message_id?: string | null;
};

type ListResponse = {
  data?: ResendReceivedListItem[];
  has_more?: boolean;
};

/** One page of mail Resend has already accepted. Used to catch anything the webhook did not store. */
export async function listResendReceivedEmails(after?: string): Promise<{
  items: ResendReceivedListItem[];
  hasMore: boolean;
}> {
  const apiKey = await getResendApiKey();
  if (!apiKey) return { items: [], hasMore: false };

  const url = new URL("https://api.resend.com/emails/receiving");
  url.searchParams.set("limit", "100");
  if (after) url.searchParams.set("after", after);

  const res = await fetch(url, { headers: resendApiHeaders(apiKey) });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Resend receiving list ${res.status}: ${detail}`);
  }
  const json = (await res.json()) as ListResponse;
  return { items: json.data ?? [], hasMore: Boolean(json.has_more) };
}
