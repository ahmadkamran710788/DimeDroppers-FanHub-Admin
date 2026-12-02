import { config } from "@/config";
import { routes } from "@/utils/routes";

export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The organizations (schools) inside one district, for the public claim page. Same proxy pattern as the
 * other claim routes: this same-origin, server-only handler attaches the secret x-fanhub-key and forwards to
 * the backend. The page is public — no auth cookies/token. The visitor's query params (`search`, `page`,
 * `limit`) are passed through; the backend's JSON (`data[0].items`) is returned as-is.
 */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/fanhub-claim/districts/[districtId]/organizations">
) {
  const { districtId } = await params;
  if (!UUID.test(districtId)) {
    return Response.json({ success: false, message: "Unknown district.", data: [] }, { status: 400 });
  }

  const apiKey = process.env.FANHUB_API_KEY;
  if (!apiKey) {
    return Response.json({ success: false, message: "Search is not configured.", data: [] }, { status: 500 });
  }

  const incoming = new URL(request.url).searchParams;
  const forwarded = new URLSearchParams();
  for (const key of ["search", "page", "limit"]) {
    const value = incoming.get(key);
    if (value !== null) forwarded.set(key, value);
  }

  try {
    const res = await fetch(
      `${config.apiUrl}/${routes.api.fanhubClaimDistrictOrganizations(districtId)}?${forwarded.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          // The shared backend key — stays on the server, never sent to the browser.
          "x-fanhub-key": apiKey,
        },
        cache: "no-store",
      }
    );

    const json = await res.json().catch(() => null);
    return Response.json(json ?? { success: false, message: "Couldn't load organizations.", data: [] }, {
      status: res.status,
    });
  } catch {
    return Response.json({ success: false, message: "Couldn't reach the search service.", data: [] }, { status: 502 });
  }
}
