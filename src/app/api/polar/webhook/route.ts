import { fetchAction } from "convex/nextjs";
import { NextResponse } from "next/server";
import { api } from "../../../../../convex/_generated/api";

export async function POST(request: Request) {
  const rawBody = await request.text();

  try {
    const result = await fetchAction(api.webhooks.handlePolar, {
      headers: {
        "webhook-id": request.headers.get("webhook-id") ?? "",
        "webhook-signature": request.headers.get("webhook-signature") ?? "",
        "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
      },
      rawBody,
    });

    return NextResponse.json(result, {
      status: 202,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook processing failed.";
    const status = message.includes("signature") || message.includes("WEBHOOK")
      ? 403
      : 500;

    return NextResponse.json(
      {
        error: message,
        ok: false,
      },
      {
        status,
      },
    );
  }
}
