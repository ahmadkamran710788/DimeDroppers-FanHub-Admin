// Sites External Links' "Test Connection" may fetch. The check runs on our server, so it is kept to these hosts
// (and their subdomains) instead of any URL, which would let the route reach internal addresses.
export const LINK_CHECK_HOSTS = {
  ticketing: ["gofan.co"],
  streaming: ["nfhsnetwork.com"],
  // The common team fundraising platforms. A page on another site is saved without a test ("Not testable").
  fundraising: [
    "givebutter.com",
    "gofundme.com",
    "snap-raise.com",
    "donorbox.org",
    "fundly.com",
    "flipgive.com",
    "99pledges.com",
  ],
};

export const ALL_LINK_CHECK_HOSTS = Object.values(LINK_CHECK_HOSTS).flat();

// Whether `host` is one of `hosts` or a subdomain of one.
export function isCheckableHost(host: string, hosts: readonly string[] = ALL_LINK_CHECK_HOSTS): boolean {
  return hosts.some((h) => host === h || host.endsWith(`.${h}`));
}
