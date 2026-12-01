import { config } from "@/config";
import { routes } from "@/utils/routes";

export const runtime = "nodejs";

/**
 * Organization search for the public claim page. The browser can't hold the backend's x-fanhub-key (anything
 * shipped to the client is readable), so it posts here and this same-origin, server-only handler attaches the
 * key and forwards to the dedicated claim organizations endpoint. No auth cookies/token — the page is public.
 * That endpoint returns only claimable organizations (never tournament events) and each item's `isClaimed`.
 * Body: `{ search }`. Response: the backend's JSON (`data[0].items`) passed straight through.
 */
export async function POST(request: Request) {
  const { search } = (await request.json().catch(() => ({}))) as { search?: string };

  const apiKey = process.env.FANHUB_API_KEY;
  if (!apiKey) {
    return Response.json({ success: false, message: "Search is not configured.", data: [] }, { status: 500 });
  }

  try {
    const res = await fetch(`${config.apiUrl}/${routes.api.fanhubClaimOrganizations}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // The shared backend key — stays on the server, never sent to the browser.
        "x-fanhub-key": apiKey,
      },
      body: JSON.stringify({ search: search ?? "", page: 1, limit: 20 }),
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);
    return Response.json(json ?? { success: false, message: "Couldn't load organizations.", data: [] }, {
      status: res.status,
    });
  } catch {
    return Response.json({ success: false, message: "Couldn't reach the search service.", data: [] }, { status: 502 });
  }
}
