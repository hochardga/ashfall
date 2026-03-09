import "server-only";

import { z } from "zod";

const envSchema = z.object({
  CONVEX_DEPLOYMENT: z.string().min(1),
  CONVEX_SITE_URL: z.string().url(),
  AUTH_SECRET: z.string().min(1),
  AUTH_GOOGLE_ID: z.string().min(1).optional(),
  AUTH_GOOGLE_SECRET: z.string().min(1).optional(),
  POLAR_ACCESS_TOKEN: z.string().min(1),
  POLAR_PRODUCT_MONTHLY_ID: z.string().min(1),
  POLAR_PRODUCT_ANNUAL_ID: z.string().min(1),
  POLAR_SERVER: z.enum(["production", "sandbox"]).optional(),
  POLAR_WEBHOOK_SECRET: z.string().min(1),
  POLAR_ORGANIZATION_ID: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_CONVEX_URL: z.string().url(),
  NEXT_PUBLIC_CONVEX_SITE_URL: z.string().url(),
  NEXT_PUBLIC_POSTHOG_KEY: z.string().min(1),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url(),
});

export const env = envSchema.parse({
  CONVEX_DEPLOYMENT: process.env.CONVEX_DEPLOYMENT,
  CONVEX_SITE_URL: process.env.CONVEX_SITE_URL,
  AUTH_SECRET: process.env.AUTH_SECRET,
  AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID,
  AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET,
  POLAR_ACCESS_TOKEN: process.env.POLAR_ACCESS_TOKEN,
  POLAR_PRODUCT_MONTHLY_ID: process.env.POLAR_PRODUCT_MONTHLY_ID,
  POLAR_PRODUCT_ANNUAL_ID: process.env.POLAR_PRODUCT_ANNUAL_ID,
  POLAR_SERVER: process.env.POLAR_SERVER,
  POLAR_WEBHOOK_SECRET: process.env.POLAR_WEBHOOK_SECRET,
  POLAR_ORGANIZATION_ID: process.env.POLAR_ORGANIZATION_ID,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_CONVEX_URL: process.env.NEXT_PUBLIC_CONVEX_URL,
  NEXT_PUBLIC_CONVEX_SITE_URL: process.env.NEXT_PUBLIC_CONVEX_SITE_URL,
  NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
  NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
});
