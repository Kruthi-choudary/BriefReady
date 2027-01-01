import { describe, it, expect } from "vitest";
import { maskPII } from "../mask";

describe("maskPII", () => {
  it("masks an email address", () => {
    const { maskedText, maskedCount } = maskPII("Reach me at owner@example.com please.");
    expect(maskedText).toBe("Reach me at [email hidden] please.");
    expect(maskedCount.emails).toBe(1);
  });

  it("masks a phone number with separators", () => {
    const { maskedText, maskedCount } = maskPII("Call +91 98765 43210 anytime.");
    expect(maskedText).toContain("[phone hidden]");
    expect(maskedCount.phones).toBe(1);
  });

  it("does not mask ordinary short numbers like prices or counts", () => {
    const { maskedText } = maskPII("Budget is Rs. 12500 for 5 pages.");
    expect(maskedText).toBe("Budget is Rs. 12500 for 5 pages.");
  });

  it("leaves unrelated text untouched", () => {
    const { maskedText } = maskPII("Parents should see batch timings.");
    expect(maskedText).toBe("Parents should see batch timings.");
  });

  it("is idempotent — masking already-masked text changes nothing further", () => {
    // The client masks before sending; the server masks again as defense in
    // depth. Running it twice must not corrupt the text or double-count.
    const first = maskPII("Call me at owner@example.com or +91 98765 43210.");
    const second = maskPII(first.maskedText);
    expect(second.maskedText).toBe(first.maskedText);
    expect(second.maskedCount.emails).toBe(0);
    expect(second.maskedCount.phones).toBe(0);
  });

  it("masks multiple distinct details and counts each one", () => {
    const { maskedCount } = maskPII(
      "Email me at a@b.com or call +1 555 123 4567, or text owner2@example.org.",
    );
    expect(maskedCount.emails).toBe(2);
    expect(maskedCount.phones).toBe(1);
  });
});
