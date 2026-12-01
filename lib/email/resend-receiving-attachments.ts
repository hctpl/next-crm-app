import { getResendApiKey } from "@/lib/resend";
import { persistAttachmentBuffer } from "@/lib/email/persist-attachment";
import type { EmailStoredAttachment } from "@/lib/email/attachment-types";
import { resendApiHeaders } from "@/lib/email/resend-http";

export type ResendAttachmentRow = {
  id: string;
  filename: string;
  size?: number;
  content_type?: string;
  download_url?: string;
};

type ListResponse = {
  data?: ResendAttachmentRow[];
  has_more?: boolean;
};

/** List attachment metadata from Resend Receiving (no download). */
export async function listResendInboundAttachmentRows(
  resendEmailId: string
): Promise<ResendAttachmentRow[]> {
  const apiKey = await getResendApiKey();
  if (!apiKey) {
    console.warn("[resend-inbound] RESEND_API_KEY missing — cannot list attachments");
    return [];
  }

  const rows: ResendAttachmentRow[] = [];
  let after: string | undefined;

  for (let page = 0; page < 20; page++) {
    const url = new URL(
      `https://api.resend.com/emails/receiving/${encodeURIComponent(resendEmailId)}/attachments`
    );
    url.searchParams.set("limit", "100");
    if (after) url.searchParams.set("after", after);

    const listRes = await fetch(url.toString(), { headers: resendApiHeaders(apiKey) });
    if (!listRes.ok) {
      const detail = await listRes.text().catch(() => "");
      console.warn(
        "[resend-inbound] attachments list failed:",
        listRes.status,
        detail.slice(0, 300)
      );
      break;
    }

    const json = (await listRes.json()) as ListResponse;
    const batch = json.data ?? [];
    rows.push(...batch);

    if (!json.has_more || batch.length === 0) break;
    const lastId = batch[batch.length - 1]?.id;
    if (!lastId || lastId === after) break;
    after = lastId;
  }

  return rows;
}

/** Download inbound attachments from Resend and copy into CRM storage. */
export async function fetchAndPersistResendInboundAttachments(
  resendEmailId: string
): Promise<EmailStoredAttachment[]> {
  const rows = await listResendInboundAttachmentRows(resendEmailId);
  const stored: EmailStoredAttachment[] = [];

  for (const row of rows) {
    if (!row.download_url || !row.filename) continue;
    try {
      const fileRes = await fetch(row.download_url);
      if (!fileRes.ok) {
        console.warn("[resend-inbound] download failed:", row.filename, fileRes.status);
        continue;
      }
      const buffer = Buffer.from(await fileRes.arrayBuffer());
      if (!buffer.length) continue;
      const mime = row.content_type?.trim() || "application/octet-stream";
      stored.push(await persistAttachmentBuffer(row.filename, mime, buffer));
    } catch (err) {
      console.warn("[resend-inbound] attachment persist failed:", row.filename, err);
    }
  }

  return stored;
}