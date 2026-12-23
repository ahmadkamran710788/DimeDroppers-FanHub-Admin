// A signed image link (CloudFront or S3) is signed afresh in every API answer, so the same picture comes back under a
// new URL after every poll or page change, and the browser downloads it again. stableSignedUrl keeps the first link
// seen for each file while it's still valid, so the picture the browser already has is reused.
//
// Only for pictures this panel can't change (fans' avatars): one replaced under the same file name would keep showing
// the old picture until its link expires.

// Switch to the newer link a minute before the kept one expires, so an image never loads on a link about to lapse.
const RENEW_BEFORE_MS = 60_000;

const kept = new Map<string, { url: string; expiresAt: number }>();

// When a signed link stops working: CloudFront's `Expires` (seconds), or S3's `X-Amz-Date` + `X-Amz-Expires`.
function expiryOf(url: URL): number | null {
  const cloudFront = Number(url.searchParams.get("Expires"));
  if (cloudFront > 0) return cloudFront * 1000;
  const signedAt = url.searchParams.get("X-Amz-Date")?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  const seconds = Number(url.searchParams.get("X-Amz-Expires"));
  if (!signedAt || !(seconds > 0)) return null;
  const [, y, mo, d, h, mi, s] = signedAt.map(Number);
  return Date.UTC(y, mo - 1, d, h, mi, s) + seconds * 1000;
}

export function stableSignedUrl(src: string): string {
  if (!src.startsWith("http")) return src;
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return src;
  }
  const expiresAt = expiryOf(url);
  // Not a signed link: its URL doesn't change between answers anyway.
  if (expiresAt === null) return src;
  const file = url.origin + url.pathname;
  const previous = kept.get(file);
  if (previous && previous.expiresAt - RENEW_BEFORE_MS > Date.now()) return previous.url;
  kept.set(file, { url: src, expiresAt });
  return src;
}
