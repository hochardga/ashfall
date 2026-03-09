import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildPolarCheckoutUrls,
  getValidatedReturnUrl,
  normalizePolarHeaders,
} from "../polar";

describe("polar helpers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("builds checkout URLs on the app origin and preserves existing params", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://127.0.0.1:3001");

    const result = buildPolarCheckoutUrls(
      "http://127.0.0.1:3001/account/billing?returnTo=%2Fcase%2Fblackwood-signal",
    );

    expect(result.successUrl).toContain("checkout=success");
    expect(result.successUrl).toContain("checkoutId=%7BCHECKOUT_ID%7D");
    expect(result.successUrl).toContain("returnTo=%2Fcase%2Fblackwood-signal");
    expect(result.cancelUrl).toContain("checkout=cancelled");
  });

  it("rejects cross-origin return URLs", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://127.0.0.1:3001");

    expect(() =>
      getValidatedReturnUrl("https://malicious.example/account/billing"),
    ).toThrow("INVALID_RETURN_URL");
  });

  it("normalizes webhook headers to lowercase", () => {
    const headers = normalizePolarHeaders(
      new Headers({
        "Webhook-ID": "evt_123",
        "Webhook-Signature": "sig_123",
      }),
    );

    expect(headers).toEqual({
      "webhook-id": "evt_123",
      "webhook-signature": "sig_123",
    });
  });
});
