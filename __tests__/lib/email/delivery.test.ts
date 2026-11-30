import { expandAddressAliases, normalizeEmailAddress } from "@/lib/email/resend-inbound";
import { formatRfcMessageIdHeader } from "@/lib/email/resend-mail";

describe("inbound address matching", () => {
  it("treats a plus-address as the same mailbox", () => {
    expect(expandAddressAliases(["Ada <Ada+reply@vensailabs.in>"])).toEqual([
      "ada+reply@vensailabs.in",
      "ada@vensailabs.in",
    ]);
    expect(normalizeEmailAddress("Person (work) <person@vensailabs.in>")).toBe("person@vensailabs.in");
  });
});

describe("reply headers", () => {
  it("wraps a bare message id so providers accept the reply", () => {
    expect(formatRfcMessageIdHeader("abc@mail.example")).toBe("<abc@mail.example>");
    expect(formatRfcMessageIdHeader("<abc@mail.example>")).toBe("<abc@mail.example>");
    expect(formatRfcMessageIdHeader("  ")).toBeUndefined();
  });
});
