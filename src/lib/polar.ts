import { Polar } from "@polar-sh/sdk";
import { validateEvent } from "@polar-sh/sdk/webhooks";
import type { BillingPlan } from "./case-content";

export type RelevantPolarWebhookEvent = ReturnType<typeof validateEvent>;
export type PolarCheckoutEvent = Extract<
  RelevantPolarWebhookEvent,
  { type: "checkout.created" | "checkout.updated" }
>;
export type PolarSubscriptionEvent = Extract<
  RelevantPolarWebhookEvent,
  {
    type:
      | "subscription.active"
      | "subscription.canceled"
      | "subscription.created"
      | "subscription.revoked"
      | "subscription.uncanceled"
      | "subscription.updated";
  }
>;

type HeaderSource = Headers | Record<string, string | null | undefined>;

function readRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing ${name}`);
  }

  return value;
}

function readOptionalServer() {
  const server = process.env.POLAR_SERVER;

  if (server === "production" || server === "sandbox") {
    return server;
  }

  return "sandbox";
}

export function getPolarClient() {
  return new Polar({
    accessToken: readRequiredEnv("POLAR_ACCESS_TOKEN"),
    server: readOptionalServer(),
  });
}

export function getPolarProductId(plan: BillingPlan) {
  return plan === "annual"
    ? readRequiredEnv("POLAR_PRODUCT_ANNUAL_ID")
    : readRequiredEnv("POLAR_PRODUCT_MONTHLY_ID");
}

export function getPlanFromPolarProductId(productId?: string | null) {
  if (!productId) {
    return undefined;
  }

  if (productId === process.env.POLAR_PRODUCT_ANNUAL_ID) {
    return "annual" as const;
  }

  if (productId === process.env.POLAR_PRODUCT_MONTHLY_ID) {
    return "monthly" as const;
  }

  return undefined;
}

export function getValidatedReturnUrl(returnUrl: string) {
  const appUrl = new URL(readRequiredEnv("NEXT_PUBLIC_APP_URL"));
  const url = new URL(returnUrl, appUrl);

  if (url.origin !== appUrl.origin) {
    throw new Error("INVALID_RETURN_URL");
  }

  return url;
}

export function buildPolarCheckoutUrls(returnUrl: string) {
  const validatedReturnUrl = getValidatedReturnUrl(returnUrl);
  const successUrl = new URL(validatedReturnUrl);
  const cancelUrl = new URL(validatedReturnUrl);

  successUrl.searchParams.set("checkout", "success");
  successUrl.searchParams.set("checkoutId", "{CHECKOUT_ID}");

  cancelUrl.searchParams.set("checkout", "cancelled");

  return {
    cancelUrl: cancelUrl.toString(),
    successUrl: successUrl.toString(),
  };
}

export function normalizePolarHeaders(headers: HeaderSource) {
  if (headers instanceof Headers) {
    return Object.fromEntries(
      Array.from(headers.entries(), ([key, value]) => [key.toLowerCase(), value]),
    );
  }

  return Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value ?? ""]),
  );
}

export function validatePolarWebhook(
  rawBody: string,
  headers: HeaderSource,
) {
  return validateEvent(
    rawBody,
    normalizePolarHeaders(headers) as Record<string, string>,
    readRequiredEnv("POLAR_WEBHOOK_SECRET"),
  ) as RelevantPolarWebhookEvent;
}

export function isPolarCheckoutEvent(
  event: RelevantPolarWebhookEvent,
): event is PolarCheckoutEvent {
  return event.type === "checkout.created" || event.type === "checkout.updated";
}

export function isPolarSubscriptionEvent(
  event: RelevantPolarWebhookEvent,
): event is PolarSubscriptionEvent {
  return (
    event.type === "subscription.active" ||
    event.type === "subscription.canceled" ||
    event.type === "subscription.created" ||
    event.type === "subscription.revoked" ||
    event.type === "subscription.uncanceled" ||
    event.type === "subscription.updated"
  );
}
