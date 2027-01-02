import { describe, it, expect } from "vitest";
import { maskPII, isContactDetailOnly } from "../mask";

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

  // --- Varied real-world phone formats (brackets, country codes, dots) ---

  it("masks a bracketed area-code phone number", () => {
    const { maskedText, maskedCount } = maskPII("Call (022) 2345-6789 during office hours.");
    expect(maskedText).toContain("[phone hidden]");
    expect(maskedText).not.toMatch(/\d{4,}/);
    expect(maskedCount.phones).toBe(1);
  });

  it("masks a dot-separated phone number with no spaces", () => {
    const { maskedText } = maskPII("Ping me on 098765.43210 anytime.");
    expect(maskedText).toContain("[phone hidden]");
  });

  it("masks a US-style phone number with a country code", () => {
    const { maskedText } = maskPII("US number: +1-555-123-4567.");
    expect(maskedText).toContain("[phone hidden]");
  });

  it("masks a plain unbroken mobile number", () => {
    const { maskedText } = maskPII("Ring 9876543210 before noon.");
    expect(maskedText).toContain("[phone hidden]");
  });

  // --- Prices, dates, quantities, and years must never be masked ---

  it("does not mask an ISO-style date even though it's digits and hyphens", () => {
    const { maskedText } = maskPII("Launch by 2027-03-01 please.");
    expect(maskedText).toBe("Launch by 2027-03-01 please.");
  });

  it("does not mask a DD/MM/YYYY date", () => {
    const { maskedText } = maskPII("Deadline is 15/03/2027 for sure.");
    expect(maskedText).toBe("Deadline is 15/03/2027 for sure.");
  });

  it("does not mask a bare year", () => {
    const { maskedText } = maskPII("We started this business in 2019.");
    expect(maskedText).toBe("We started this business in 2019.");
  });

  it("does not mask a large rupee budget figure even if digit-heavy", () => {
    const { maskedText } = maskPII("Budget is around Rs. 1250000 for the whole project.");
    expect(maskedText).toBe("Budget is around Rs. 1250000 for the whole project.");
  });

  it("does not mask a currency-symbol-prefixed price", () => {
    const { maskedText } = maskPII("We can pay ₹1234567 total, paid in two parts.");
    expect(maskedText).toBe("We can pay ₹1234567 total, paid in two parts.");
  });

  it("does not mask small quantities like page counts or revision rounds", () => {
    const { maskedText } = maskPII("We need 5 pages and 3 rounds of revisions.");
    expect(maskedText).toBe("We need 5 pages and 3 rounds of revisions.");
  });
});

describe("isContactDetailOnly", () => {
  it("is true for a sentence that's just the client's contact details", () => {
    expect(isContactDetailOnly("Call [phone hidden] or mail [email hidden].")).toBe(true);
  });

  it("is true for a short phone-only sentence in a different phrasing", () => {
    expect(isContactDetailOnly("Reach me anytime at [phone hidden].")).toBe(true);
  });

  it("is false for a real feature request that happens to mention contact details", () => {
    expect(
      isContactDetailOnly(
        "Add a contact form so visitors can email [email hidden] directly from the site.",
      ),
    ).toBe(false);
  });

  it("is false when there is no masked placeholder at all", () => {
    expect(isContactDetailOnly("We need a booking form on the site.")).toBe(false);
  });

  it("is false for an email-only sentence with a lot of other real content", () => {
    expect(
      isContactDetailOnly(
        "Our support team should be reachable through [email hidden] and we'd like a dedicated support page with a ticket history for each customer.",
      ),
    ).toBe(false);
  });
});
