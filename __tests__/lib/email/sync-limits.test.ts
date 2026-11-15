import {
  capImapUids,
  nextBackfillBefore,
  selectBackfillUids,
  watermarkAfterFetch,
} from "@/lib/email/sync-limits";

describe("capImapUids", () => {
  it("returns all uids when under max", () => {
    expect(capImapUids([1, 2, 3], 0, 10)).toEqual([1, 2, 3]);
  });

  it("keeps newest uids on first import", () => {
    expect(capImapUids([1, 2, 3, 4, 5], 0, 3)).toEqual([3, 4, 5]);
  });

  it("processes oldest new uids incrementally", () => {
    expect(capImapUids([10, 11, 12, 13], 9, 2)).toEqual([10, 11]);
  });

  it("walks older mail from the newest gap downward", () => {
    expect(selectBackfillUids([1, 2, 3, 4, 5], 6, 2)).toEqual([4, 5]);
    expect(nextBackfillBefore([4, 5])).toBe(4);
    expect(nextBackfillBefore([1])).toBe(0);
  });

  it("does not move the cursor past a message that failed to download", () => {
    expect(watermarkAfterFetch(10, [11, 12, 13], [11, 13])).toBe(11);
    expect(watermarkAfterFetch(10, [11, 12], [11, 12])).toBe(12);
  });
});
