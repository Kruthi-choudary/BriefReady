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
});
