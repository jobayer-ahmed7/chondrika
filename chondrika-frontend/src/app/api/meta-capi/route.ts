import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!BACKEND_API_URL) {
      return NextResponse.json(
        { success: false, message: "API URL not configured" },
        { status: 500 }
      );
    }

    // Extract real client IP and User-Agent from the request
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const clientUserAgent = request.headers.get("user-agent") || "";

    // Merge client IP and UA into user_data
    const payload = {
      ...body,
      user_data: {
        ...(body.user_data || {}),
        client_ip_address: clientIp,
        client_user_agent: clientUserAgent,
        fbp: body.fbp || body.user_data?.fbp,
        fbc: body.fbc || body.user_data?.fbc,
      },
    };

    // Remove top-level fbp/fbc (now in user_data)
    delete payload.fbp;
    delete payload.fbc;

    // Fire-and-forget to backend CAPI endpoint
    fetch(`${BACKEND_API_URL}/capi/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => {
      // Silent fail — CAPI is supplementary to browser Pixel
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}
