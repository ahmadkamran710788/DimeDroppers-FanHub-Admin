import { config } from "@/config";
import { routes } from "@/utils/routes";

export const runtime = "nodejs";

/**
 * District search for the public claim page. Same pattern as the schools route: the browser can't hold the
 * backend's x-fanhub-key, so it calls this same-origin handler, which attaches the key and forwards to the
 * FanHub districts endpoint. The page is public — no auth cookies/token. The visitor's query params
 * (`search`, `state`, `page`, `limit`) are passed straight through; the backend's JSON is returned as-is.
 */
export async function GET(request: Request) {
  const apiKey = process.env.FANHUB_API_KEY;
  if (!apiKey) {
    return Response.json({ success: false, message: "Search is not configured.", data: [] }, { status: 500 });
  }

  const incoming = new URL(request.url).searchParams;
  const forwarded = new URLSearchParams();
  for (const key of ["search", "state", "page", "limit"]) {
    const value = incoming.get(key);
    if (value !== null) forwarded.set(key, value);
  }

  try {
    const res = await fetch(`${config.apiUrl}/${routes.api.fanhubClaimDistricts}?${forwarded.toString()}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        // The shared backend key — stays on the server, never sent to the browser.
        "x-fanhub-key": apiKey,
      },
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);
    return Response.json(json ?? { success: false, message: "Couldn't load districts.", data: [] }, {
      status: res.status,
    });
  } catch {
    return Response.json({ success: false, message: "Couldn't reach the search service.", data: [] }, { status: 502 });
  }
}
