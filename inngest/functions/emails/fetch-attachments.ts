import { inngest } from "@/inngest/client";
import { fetchAndPersistEmailAttachments } from "@/lib/email/fetch-email-attachments";

export const emailFetchAttachments = inngest.createFunction(
  {
    id: "email-fetch-attachments",
    name: "Email: Fetch attachments on demand",
    concurrency: { limit: 4 },
    triggers: [{ event: "email/fetch-attachments" }],
  },
  async ({ event }) => {
    const { emailId } = event.data as { emailId: string };
    try {
      const saved = await fetchAndPersistEmailAttachments(emailId);
      return { saved };
    } catch (e) {
      console.warn(`[email/fetch-attachments] failed for ${emailId}:`, e);
      return { saved: false };
    }
  }
);