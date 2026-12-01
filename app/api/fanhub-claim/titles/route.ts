import { config } from "@/config";
import { routes } from "@/utils/routes";

export const runtime = "nodejs";

/**
 * Title options for the public claim page (the Title dropdown). No query, no body. Same proxy pattern as the
 * schools/districts routes: this same-origin handler attaches the secret x-fanhub-key and forwards to the
 * FanHub titles endpoint, so the key never reaches the browser. The backend's JSON (`data` is the list of
 * { code, label }) is returned as-is.
 */
export async function GET() {
  const apiKey = process.env.FANHUB_API_KEY;
  if (!apiKey) {
    return Response.json({ success: false, message: "Titles are not configured.", data: [] }, { status: 500 });
  }

  try {
    const res = await fetch(`${config.apiUrl}/${routes.api.fanhubClaimTitles}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "x-fanhub-key": apiKey,
      },
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);
    return Response.json(json ?? { success: false, message: "Couldn't load titles.", data: [] }, {
      status: res.status,
    });
  } catch {
    return Response.json({ success: false, message: "Couldn't reach the title service.", data: [] }, { status: 502 });
  }
}
