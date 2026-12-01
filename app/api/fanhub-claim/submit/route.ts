
import { config } from "@/config";
import { routes } from "@/utils/routes";

export const runtime = "nodejs";

/**
 * Submit a claim for the public claim page. Same proxy pattern as the other claim routes: this same-origin
 * handler attaches the secret x-fanhub-key and forwards the claim body (ORGANIZATION or DISTRICT) to the
 * FanHub endpoint. The backend's JSON and status (201 on success, or an error envelope whose `message` the
 * UI shows) are passed straight through.
 *
 * Note: the backend rate-limits submits by IP. Every claim arrives from this server's address, so they
 * share one allowance — see FANHUB_CLAIM_YOUR_HUB_WEBSITE.md.
 */
export async function POST(request: Request) {
  const apiKey = process.env.FANHUB_API_KEY;
  if (!apiKey) {
    return Response.json({ success: false, message: "Claims are not configured.", data: [] }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  if (!body) {
    return Response.json({ success: false, message: "Invalid request.", data: [] }, { status: 400 });
  }

  try {
    const res = await fetch(`${config.apiUrl}/${routes.api.fanhubClaimSubmit}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-fanhub-key": apiKey,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);
    return Response.json(json ?? { success: false, message: "Couldn't submit the claim.", data: [] }, {
      status: res.status,
    });
  } catch {
    return Response.json({ success: false, message: "Couldn't reach the claim service.", data: [] }, { status: 502 });
  }
}
