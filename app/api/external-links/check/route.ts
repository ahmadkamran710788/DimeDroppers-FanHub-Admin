import { isCheckableHost } from "@/utils/constants/link-check-hosts";

export const runtime = "nodejs";

const TIMEOUT_MS = 8_000;

/**
 * "Test Connection" for External Links. The browser can't request gofan.co, nfhsnetwork.com or a
 * fundraising page directly (CORS), so this server-only handler fetches the page and reports whether it
 * answered successfully. Body: `{ url }`. Response: `{ ok, status?, message? }`.
 */
export async function POST(request: Request) {
  const { url } = (await request.json().catch(() => ({}))) as { url?: string };

  let target: URL;
  try {
    target = new URL(url ?? "");
  } catch {
    return Response.json({ ok: false, message: "Enter a valid URL." }, { status: 400 });
  }
  if (target.protocol !== "https:" || !isCheckableHost(target.hostname)) {
    return Response.json(
      { ok: false, message: "This link can't be tested." },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(target, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return Response.json({ ok: res.ok, status: res.status });
  } catch {
    return Response.json({ ok: false, message: "The link could not be reached." });
  }
}
