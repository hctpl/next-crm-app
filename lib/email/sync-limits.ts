/** Max messages imported per folder on first sync (newest first in the search window). */
export const EMAIL_INITIAL_IMPORT_MAX = 150;

/** Max new UIDs processed per folder on each sync run (avoids huge Inngest steps). */
export const EMAIL_SYNC_BATCH_MAX = 100;

/** First-time IMAP search window — keep smaller than full history for fast onboarding. */
export const EMAIL_FIRST_SYNC_SINCE_MS = 14 * 24 * 60 * 60 * 1000;

export function capImapUids(uids: number[], lastUid: number, max: number): number[] {
  if (uids.length <= max) return uids;
  const sorted = [...uids].sort((a, b) => a - b);
  if (lastUid === 0) return sorted.slice(-max);
  return sorted.slice(0, max);
}

/** Newest UIDs strictly below a cursor, so older mail is imported without skipping the gap. */
export function selectBackfillUids(uids: number[], beforeUid: number, max: number): number[] {
  const older = uids.filter((uid) => uid > 0 && uid < beforeUid).sort((a, b) => a - b);
  if (older.length <= max) return older;
  return older.slice(-max);
}

/**
 * Advance the high-water mark only through UIDs whose headers were actually stored.
 * A hole stops the cursor so the missing message is tried again.
 */
export function watermarkAfterFetch(previous: number, requested: number[], received: number[]): number {
  const got = new Set(received);
  let watermark = previous;
  for (const uid of [...requested].sort((a, b) => a - b)) {
    if (uid <= watermark) continue;
    if (!got.has(uid)) break;
    watermark = uid;
  }
  return watermark;
}

/** Next older-than cursor. 0 means the history walk is finished. */
export function nextBackfillBefore(processed: number[]): number {
  if (processed.length === 0) return 0;
  const min = Math.min(...processed);
  return min <= 1 ? 0 : min;
}
