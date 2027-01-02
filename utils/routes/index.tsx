export const routes = {
  ui: {
    indexRoute: "/",
    profile: "/profile",
    // One Organization Profile section's edit page (Figma 9.2), e.g. /profile/edit/organization.
    profileEdit: (section: string) => `/profile/edit/${section}`,
    // Public claim/registration flow (no session needed — allowed through in proxy.ts): enter an
    // email, pick your organization, submit; the result opens the success or failure screen.
    fanhubClaim: "/fanhub-claim",
    fanhubClaimSuccess: "/fanhub-claim/success",
    fanhubClaimFailure: "/fanhub-claim/failure",
    signIn: "/auth/sign-in",
    // Pick an organization or a sponsor account; each opens its own sign-up form.
    signUp: "/auth/sign-up",
    // "I'm an organization" → the kind of organization → its sign-up, with that type set.
    organizationType: "/auth/sign-up/organization-type",
    organizationSignUp: "/auth/organization-sign-up",
    organizationSignUpAs: (type: string) => `/auth/organization-sign-up?type=${type}`,
    // Sponsor sign-up: Account → Brand → Review, sent as one request on Finish.
    sponsorSignUp: "/auth/sponsor-sign-up",
    schedule: "/schedule",
    scorekeepers: "/scorekeepers",
    videographers: "/videographers",
    scorekeeperRequests: "/scorekeeper-requests",
    videographerRequests: "/videographer-requests",
    // What Fan Hub moderation hid or removed on the org's Fan Wall and pools (FANHUB_MODERATION_ADMIN.md §8–9).
    moderation: "/moderation",
    importSchedule: "/schedule/import",
    gameRecap: (gameId: string) => `/schedule/games/${gameId}/recap`,
    gameHighlights: (gameId: string) => `/schedule/games/${gameId}/highlights`,
    gameShop: (gameId: string) => `/schedule/games/${gameId}/shop`,
    // Full-page game form (redesign 2.4 / 2.6): add a game, edit one, or duplicate one into a new game.
    addGame: "/schedule/games/new",
    editGame: (gameId: string) => `/schedule/games/${gameId}/edit`,
    duplicateGame: (gameId: string) => `/schedule/games/${gameId}/duplicate`,
    externalLinks: "/external-links",
    inventory: "/inventory",
    teams: "/teams",
    addTeam: "/teams/add",
    // `tab` (e.g. "staff") opens that tab of the team's page.
    teamDetails: (teamId: string, tab?: string) => (tab ? `/teams/${teamId}?tab=${tab}` : `/teams/${teamId}`),
    // `from: "teams"`: opened from the Teams list, so Back, Cancel and Save return there.
    editTeam: (teamId: string, from?: "teams") => (from ? `/teams/${teamId}/edit?from=${from}` : `/teams/${teamId}/edit`),
    // Add Team started from this team's name, activity, level and gender.
    duplicateTeam: (teamId: string) => `/teams/${teamId}/duplicate`,
    addTeamPlayer: (teamId: string) => `/teams/${teamId}/players/new`,
    addTeamStaff: (teamId: string) => `/teams/${teamId}/staff/new`,
    editTeamPlayer: (teamId: string, playerId: string) => `/teams/${teamId}/players/${playerId}/edit`,
    editTeamStaff: (teamId: string, staffId: string) => `/teams/${teamId}/staff/${staffId}/edit`,
    // A tournament team (Exposure team of one event): players, parents, staff, followers, stats, schedule.
    tournamentTeam: (eventId: string, teamId: string) => `/teams/events/${eventId}/${teamId}`,
    buyTickets: "/buy-tickets",
    // Buy Tickets 10.3 / 10.4: the full-page campaign forms.
    createTicketCampaign: "/buy-tickets/campaigns/new",
    editTicketCampaign: (campaignId: string) => `/buy-tickets/campaigns/${campaignId}/edit`,
    fundraising: "/fundraising",
    communications: "/communications",
    // Communications with one conversation open (Figma 7.1's deep link per chat).
    communicationsChat: (conversationId: string) => `/communications/${conversationId}`,
    // Communications on its Announcements tab, and the page that writes a new announcement.
    communicationsAnnouncements: "/communications?tab=announcements",
    newAnnouncement: "/communications/announcements/new",
    docsGeneralInfo: "/docs-general-info",
    // The Communications chat under an "Inbox" title; ?chat= opens one conversation (the header
    // messages box links here).
    inbox: "/inbox",
    inboxChat: (conversationId: string) => `/inbox?chat=${conversationId}`,
    fanhubAi: "/fanhub-ai",
    // The organiser agent with one of its threads open.
    fanhubAiThread: (threadId: string) => `/fanhub-ai?thread=${threadId}`,
    commandCenter: "/command-center",
    // Tournament: one event's divisions, venues, standings and brackets (event picked at the top).
    divisions: "/divisions",
    venues: "/venues",
    standings: "/standings",
    brackets: "/brackets",
    engagement: "/engagement",
    createFundraisingCampaign: "/fundraising/create",
    // The same page with a team already picked (a school team, or a tournament event team).
    createFundraisingCampaignFor: (teamId: string) => `/fundraising/create?team=${teamId}`,
    editFundraisingCampaign: (id: string) => `/fundraising/${id}/edit`,
    media: "/media",
    digitalCollectibles: "/digital-collectibles",
    teamShop: "/team-shop",
    recognition: "/recognition",
    // Opens the page on the Recognition Posts section.
    recognitionPosts: "/recognition?view=posts",
    addRecognition: "/recognition/add",
    // The same wizard, filled with one recognition to edit (PATCH /fanhub/org/recognitions/:id).
    editRecognition: (id: string) => `/recognition/add?edit=${id}`,
    sponsors: "/sponsors",
    helpCenter: "/help-center",
    billingInfo: "/billing-info",
    addSponsor: "/sponsors/add",
    sponsorAddOns: "/sponsors/add-ons",
    // Beside /sponsors, not under it, so the Sponsors nav item doesn't light up on these too.
    sponsorAiAgent: "/sponsor-ai-agent",
    sponsorMessages: "/sponsor-messages",
    sponsorMessagesThread: (sponsorId: string) => `/sponsor-messages?thread=${sponsorId}`,
    fundableNeeds: "/fundable-needs",
    // `categoryCode` (and its `subcategoryCode`) start the form on the ones filtered on the list.
    createFundableNeed: (categoryCode?: string, subcategoryCode?: string) =>
      categoryCode
        ? `/fundable-needs/create?category=${encodeURIComponent(categoryCode)}${subcategoryCode ? `&subcategory=${encodeURIComponent(subcategoryCode)}` : ""}`
        : "/fundable-needs/create",
    editFundableNeed: (needId: string) => `/fundable-needs/${needId}/edit`,
    virtualCards: "/virtual-cards",
    // Opens Virtual Cards on that card (a card serves one category, need after need).
    virtualCard: (cardId: string) => `/virtual-cards?card=${encodeURIComponent(cardId)}`,
    // Affiliate Program, organisation side: take part, settings and the merchants linked to the organisation.
    affiliateProgram: "/affiliate-program",
    userDetails: (id: string | number) => `users/${id}`,
    setupWizard: {
      // Every setup step starts with this; the organization layout leaves these pages full-screen.
      base: "/setup-wizard",
      organizationDetails: "/setup-wizard/organization-details",
    },
    // Sponsor role (app/(sponsor)). Sponsorships is where a sponsor lands after sign-in.
    sponsor: {
      fundableNeeds: "/sponsor/fundable-needs",
      // A tab of Fundable Needs; with a contribution, the page confirms that payment on load (Stripe's
      // return_url after a redirect-based payment).
      fundableNeedsTab: (tab: "browse" | "funded", contributionId?: string) =>
        `/sponsor/fundable-needs?tab=${tab}${contributionId ? `&contribution=${encodeURIComponent(contributionId)}` : ""}`,
      // Campaign Planner (national accounts) and Find Organizations, as tabs; ?tab= picks one.
      sponsorships: "/sponsor/sponsorships",
      findOrganizations: "/sponsor/sponsorships?tab=find",
      brandAssets: "/sponsor/brand-assets",
      // Placement setup and performance, as tabs; ?tab= picks one.
      brandPlacements: "/sponsor/brand-placements",
      brandPlacementsTab: (tab: "setup" | "performance") => `/sponsor/brand-placements?tab=${tab}`,
      // Sponsor templates (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md): the gallery, the sponsor's designs and where
      // they are live, as tabs; ?tab= picks one.
      templates: "/sponsor/templates",
      templatesTab: (tab: "gallery" | "designs" | "live") => `/sponsor/templates?tab=${tab}`,
      cart: "/sponsor/cart",
      mySponsorships: "/sponsor/my-sponsorships",
      profile: "/sponsor/profile",
      // Billing Info: adding and choosing payment methods, billing details and billing history, on one page.
      // The old /sponsor/payment-methods redirects here (next.config.ts).
      billingInfo: "/sponsor/billing-info",
      // Stripe's return_url after a redirect-based method (Cash App, some banks): the page saves the method
      // (?setup=) or confirms the payment (?payment=) on load. Stripe appends its own parameters.
      billingInfoSetupReturn: (setupIntentId: string) =>
        `/sponsor/billing-info?setup=${encodeURIComponent(setupIntentId)}`,
      // Affiliate Program (the backend's merchant program): one tab per page under it; the old
      // /sponsor/merchant-program links redirect here (next.config.ts).
      affiliateProgram: "/sponsor/affiliate-program",
      affiliateOffers: "/sponsor/affiliate-program/offers",
      affiliateNewOffer: "/sponsor/affiliate-program/offers/new",
      affiliateOffer: (offerId: string) => `/sponsor/affiliate-program/offers/${offerId}`,
      // Card purchases replaced Receipts on 9 Dec 2026; /receipts redirects here (next.config.ts).
      affiliateCardPurchases: "/sponsor/affiliate-program/card-purchases",
      affiliateStores: "/sponsor/affiliate-program/stores",
      affiliateStatements: "/sponsor/affiliate-program/statements",
      affiliateStatement: (statementId: string) => `/sponsor/affiliate-program/statements/${statementId}`,
      affiliateBilling: "/sponsor/affiliate-program/billing",
      cartPaymentReturn: (paymentId: string) => `/sponsor/cart?payment=${encodeURIComponent(paymentId)}`,
      mySponsorshipsPaymentReturn: (paymentId: string) =>
        `/sponsor/my-sponsorships?payment=${encodeURIComponent(paymentId)}`,
    },
    // Super admin role (app/(super-admin)). The Graphics Studio is where a super admin lands after sign-in.
    superAdmin: {
      // ?tab= opens a library tab and ?template= a template, as in the developer's studio.
      graphicsStudio: "/graphics-studio",
      // A file the studio draws with or exports (public/graphics-studio): "images/court.png",
      // "fonts/Oswald_700Bold.ttf", "mobile.js".
      graphicsStudioAsset: (path: string) => `/graphics-studio/${path}`,
    },
  },

  api: {
    // Command Center: GET the stat cards + Event Readiness, the live games strip (?limit=) and a game's recap.
    // Billing info / earnings (docs FANHUB_ORG_BILLING_FRONTEND): the payout account and its Stripe link, the
    // balance, earnings, a withdrawal's fee quote, and withdrawals (GET list, POST to withdraw).
    orgBillingInfo: "fanhub/org/billing/billing-info",
    orgPayoutAccountLink: "fanhub/org/billing/billing-info/payout-account/link",
    orgBalance: "fanhub/org/billing/balance",
    orgEarnings: "fanhub/org/billing/earnings",
    orgWithdrawalQuote: "fanhub/org/billing/withdrawals/quote",
    orgWithdrawals: "fanhub/org/billing/withdrawals",
    commandCenterOverview: "fanhub/org/command-center/overview",
    commandCenterLiveGames: "fanhub/org/command-center/live-games",
    commandCenterGameRecap: (scheduleEventId: string) => `fanhub/org/command-center/games/${scheduleEventId}/recap`,
    // Media → a school game's recap, insights and thread (docs ORG_GAME_RECAP_THREAD_FRONTEND).
    gameDetailRecap: (scheduleEventId: string) => `fanhub/org/game-detail/games/${scheduleEventId}/recap`,
    gameDetailInsights: (scheduleEventId: string) => `fanhub/org/game-detail/games/${scheduleEventId}/insights`,
    gameDetailThread: (scheduleEventId: string) => `fanhub/org/game-detail/games/${scheduleEventId}/thread`,
    getArea: "areas",
    editArea: (id: string | number) => `areas/${id}`,
    // FanHub Org Auth. `auth*` are the upstream paths appended to config.apiUrl on the
    // server (in the route handlers); `proxyAuth*` are the internal Next routes the browser
    // posts to, which set the httpOnly accessToken/refreshToken cookies server-side.
    authSignin: "fanhub/org-auth/signin",
    proxyAuthSignin: "/api/auth/signin",
    authSignup: "fanhub/org-auth/signup",
    proxyAuthSignup: "/api/auth/signup",
    // Public; read from the browser (the API's per-IP sign-up limit then counts the visitor, not our server).
    authSignupOptions: "fanhub/org-auth/signup/options",
    authRefresh: "fanhub/org-auth/refresh",
    proxyAuthRefresh: "/api/auth/refresh",
    // Hands the browser the current access token (read from the httpOnly cookie, renewed if
    // stale) so apiCall can call the org endpoints below directly with a Bearer header.
    proxyAuthToken: "/api/auth/token",
    // Clears the auth cookies (no upstream call).
    proxyAuthSignout: "/api/auth/signout",
    // The signed-in organisation (GET, Bearer access token). Called straight from the browser
    // on load to restore the session after a refresh or in a new tab.
    authMe: "fanhub/org-auth/me",
    // Public "Claim your hub" flow (docs: FANHUB_CLAIM_YOUR_HUB_WEBSITE.md). Each backend path is reached
    // only through its same-origin proxy route (plain fetch, no token, so an unauthenticated visitor on the
    // public /fanhub-claim page is never signed out), which attaches the secret x-fanhub-key server-side.
    // Organization search (POST { search, page, limit }; results in `data[0].items`). This dedicated claim
    // endpoint returns only claimable organizations — no tournament events — and each item's `isClaimed`.
    fanhubClaimOrganizations: "fanhub/school-claims/organizations",
    proxyFanhubClaimOrganizations: "/api/fanhub-claim/organizations",
    // Districts search (GET ?search&state&page&limit; results in `data[0].items`).
    fanhubClaimDistricts: "fanhub/school-claims/districts",
    proxyFanhubClaimDistricts: "/api/fanhub-claim/districts",
    // Organizations inside one district (GET ?search&page&limit; same `data[0].items` shape as 1a).
    // `districtId` is the district's UUID `id` from the districts search.
    fanhubClaimDistrictOrganizations: (districtId: string) =>
      `fanhub/school-claims/districts/${districtId}/organizations`,
    proxyFanhubClaimDistrictOrganizations: (districtId: string) =>
      `/api/fanhub-claim/districts/${districtId}/organizations`,
    // Title dropdown options (GET; `data` is the list of { code, label }).
    fanhubClaimTitles: "fanhub/school-claims/titles",
    proxyFanhubClaimTitles: "/api/fanhub-claim/titles",
    // Submit the claim (POST; ORGANIZATION or DISTRICT body). 201 on success.
    fanhubClaimSubmit: "fanhub/school-claims",
    proxyFanhubClaimSubmit: "/api/fanhub-claim/submit",
    // FanHub — Step 1 "Create School" (multipart: form fields + logo).
    createSchool: "fanhub/schools",
    // FanHub — Step 1 "Update School" (when the user comes Back and re-submits an
    // already-created school).
    updateSchool: (schoolId: string) => `fanhub/schools/${schoolId}`,
    // FanHub — Setup Wizard rehydrate: the school plus its schedule events.
    getSchool: (schoolId: string, schedule = 5) => `fanhub/schools/${schoolId}?schedule=${schedule}`,
    // FanHub — Step 2 "Import Schedule": preview an ICS feed, then import it into the school.
    icsGameChanger: "fanhub/ics/gamechanger",
    icsLeagueApps: "fanhub/ics/leagueapps",
    icsSportsEngine: "fanhub/ics/sportsengine",
    icsTeamSnap: "fanhub/ics/teamsnap",
    importIcs: (schoolId: string) => `fanhub/schools/${schoolId}/import-ics`,
    // FanHub — Step 2 "Upload schedule (pdf/jpg/png)": multipart form-data with the file.
    scrapeMaxpreps: (schoolId: string) => `fanhub/scrape/maxpreps/${schoolId}`,
    // FanHub — Step 3 "Choose Activations": PATCH the school's feature-link URLs.
    featureLinks: (schoolId: string) => `fanhub/schools/${schoolId}/feature-links`,
    // External Links → "Test Connection" (server-side reachability check).
    proxyCheckExternalLink: "/api/external-links/check",
    // FanHub org endpoints (fanhub/org/*). The browser calls these straight on the backend:
    // apiCall / backendFetch (utils/api-call) attach the Bearer access token. No Next route
    // in between — they work with the token alone, no x-fanhub-key.
    //
    // Schedule CRUD
    listSchedules: "fanhub/org/schedules",
    // The seasons and venues the organisation's games really use, for the Schedule filters.
    scheduleFilterOptions: "fanhub/org/schedules/filter-options",
    // GET: game rows only (no Practice / Travel / Other); `data[0].schedules` with home/away sides.
    listScheduleGames: "fanhub/org/schedules/games",
    createSchedule: "fanhub/org/schedules",
    getSchedule: (id: string) => `fanhub/org/schedules/${id}`,
    updateSchedule: (id: string) => `fanhub/org/schedules/${id}`,
    deleteSchedule: (id: string) => `fanhub/org/schedules/${id}`,
    // POST { search, page, limit }: organisations on Fan Hub for the Add game opponent dropdown;
    // `data[0].items` with `pagination`.
    scheduleOpponents: "fanhub/org/schedules/opponents",
    // GET ?opponentSchoolId&sports[&level&gender]: the own team and the opponent's team a game would be
    // mapped to (`data[0].ownTeam` / `opponentTeam`), or the 400 the save would get. Writes nothing.
    scheduleResolveTeams: "fanhub/org/schedules/resolve-teams",
    // Scorekeeper pool. A pool member is either org-invited (status INVITED) or
    // fan-requested (REQUESTED); the org then accepts/rejects the REQUESTED ones.
    listScorekeeperPool: "fanhub/org/scorekeeper-pool",
    inviteScorekeeper: "fanhub/org/scorekeeper-pool",
    acceptScorekeeper: (memberId: string) => `fanhub/org/scorekeeper-pool/${memberId}/accept`,
    rejectScorekeeper: (memberId: string) => `fanhub/org/scorekeeper-pool/${memberId}/reject`,
    // Scorekeeper game requests — a fan asks to keep score for one game; the org reviews
    // (docs/fanhub-scorekeeper-game-request-admin.md).
    listScorekeeperRequests: "fanhub/org/scorekeeper-requests",
    acceptScorekeeperRequest: (requestId: string) => `fanhub/org/scorekeeper-requests/${requestId}/accept`,
    rejectScorekeeperRequest: (requestId: string) => `fanhub/org/scorekeeper-requests/${requestId}/reject`,
    // Videographer game requests — same shape as scorekeeper game requests
    // (docs/fanhub-videographer-game-request-admin.md).
    listVideographerRequests: "fanhub/org/videographer-requests",
    acceptVideographerRequest: (requestId: string) => `fanhub/org/videographer-requests/${requestId}/accept`,
    rejectVideographerRequest: (requestId: string) => `fanhub/org/videographer-requests/${requestId}/reject`,
    // Videographer pool — mirror of the scorekeeper pool (docs/fanhub-videographer-pool-api.md).
    listVideographerPool: "fanhub/org/videographer-pool",
    inviteVideographer: "fanhub/org/videographer-pool",
    acceptVideographer: (memberId: string) => `fanhub/org/videographer-pool/${memberId}/accept`,
    rejectVideographer: (memberId: string) => `fanhub/org/videographer-pool/${memberId}/reject`,
    revokeVideographer: (memberId: string) => `fanhub/org/videographer-pool/${memberId}`,
    // Scorekeeper — bulk-assign a fan to schedule games (PUT). Note the path is /scorekeeper
    // (singular), a sibling of /scorekeeper-pool. Body: { fanId, scheduleEventIds }.
    bulkAssignScorekeeper: "fanhub/org/scorekeeper/bulk-assign",
    // Exposure Events API integration (tournament orgs only).
    exposureSettings: "fanhub/org/exposure/settings",
    exposureSync: "fanhub/org/exposure/sync",
    exposureSyncStatus: "fanhub/org/exposure/sync/status",
    // List synced Exposure events (the FanHubSchoolEvent rows)
    listExposureEvents: "fanhub/org/exposure/events",
    // Tournament Teams page: a page of events, each with its divisions and their teams
    // (?page=&limit= up to 50, newest first; ?search= filters team names; ?eventId=, ?divisionId=).
    exposureEventsDivisionTeams: "fanhub/org/exposure/events/division-teams",
    // Per-event sub-resources. The :id is the FanHubSchoolEvent id (e.g. evt-uuid-1111),
    // NOT the numeric exposureEventId.
    exposureEventDivisions: (id: string) => `fanhub/org/exposure/events/${id}/divisions`,
    exposureEventGames: (id: string) => `fanhub/org/exposure/events/${id}/games`,
    exposureEventTeams: (id: string) => `fanhub/org/exposure/events/${id}/teams`,
    exposureEventStandings: (id: string) => `fanhub/org/exposure/events/${id}/standings`,
    exposureEventVenues: (id: string) => `fanhub/org/exposure/events/${id}/venues`,
    // Players for a team. The :teamId is the FanHubTeam id (e.g. team-uuid-001).
    // Note: this lives under exposure/teams/:teamId, NOT under events/:id.
    exposureTeamPlayers: (teamId: string) => `fanhub/org/exposure/teams/${teamId}/players`,
    // Invite a tournament team's synced player by email (POST { email }) or withdraw it (DELETE);
    // invite-only, the roster comes from Exposure (FANHUB_ORG_ROSTER_PLAYER_ADMIN.md, section 2).
    rosterFanHubPlayerInvite: (fanHubTeamId: string, playerId: string) =>
      `fanhub/org/roster/fanhub-teams/${fanHubTeamId}/players/${playerId}/invite`,
    // Tournament only: games filtered by ?eventId=&divisionId=&teamId=&status=&date=&search=&page=&limit= (teams by id).
    exposureSchedules: "fanhub/org/exposure/schedules",
    // Tournament only: one team's record, points, streak, standings row and game-by-game results.
    exposureTeamStats: (teamId: string) => `fanhub/org/exposure/teams/${teamId}/stats`,
    // Tournament event-team roles (coach, scorekeeper, videographer, player, parent). GET lists them
    // (?fanHubTeamId=&status=&role=); POST invites { email, role, fanHubTeamId, staffTitle?, fanHubPlayerId? }.
    teamRoles: "fanhub/org/team-roles",
    // DELETE removes an ACTIVE member (turns it REVOKED).
    teamRole: (memberId: string) => `fanhub/org/team-roles/${memberId}`,
    acceptTeamRole: (memberId: string) => `fanhub/org/team-roles/${memberId}/accept`,
    rejectTeamRole: (memberId: string) => `fanhub/org/team-roles/${memberId}/reject`,
    // Fundraising campaigns — a campaign belongs to one of the school's teams (teamId).
    // GET lists them (?status=&teamId=&search=&page=&limit=, plus per-status counts); POST creates one.
    campaigns: "fanhub/org/campaigns",
    // One campaign: GET reads it, PATCH edits it (or launches / ends / reopens it via status),
    // DELETE removes a draft for good and cancels anything else.
    campaign: (id: string) => `fanhub/org/campaigns/${id}`,
    // Organisation-wide fundraising totals (raised, donors, campaigns per status, last 30 days).
    campaignStats: "fanhub/org/campaigns/stats",
    // Every team of the org with its paid-donation totals (gross, net, count), teams that raised nothing included.
    donationsByTeam: "fanhub/org/donations/by-team",
    // A tournament event's donations: summary, games with campaigns, and paid donations (?page=&limit=).
    // A tournament event's teams for a team campaign (no game): GET ?search=&divisionId=, all at once.
    // A tournament event's teams, each with its campaigns and what they raised (?search=&divisionId=&status=&hasCampaigns=).
    tournamentTeamDonations: (eventId: string) => `fanhub/org/campaigns/tournament/events/${eventId}/team-donations`,
    // Create (POST) and edit (PATCH) a tournament team campaign.
    tournamentCampaigns: "fanhub/org/campaigns/tournament",
    tournamentCampaign: (id: string) => `fanhub/org/campaigns/tournament/${id}`,
    tournamentCampaignTeams: (eventId: string) => `fanhub/org/campaigns/tournament/events/${eventId}/teams`,
    eventDonations: (eventId: string) => `fanhub/org/donations/events/${eventId}`,
    // An event's notes (Docs & General Info; the API calls them documents): list (GET, paged) and create (POST).
    eventDocuments: (eventId: string) => `fanhub/org/events/${eventId}/documents`,
    // One note: get, update (PATCH name / description) and delete (soft).
    eventDocument: (eventId: string, documentId: string) => `fanhub/org/events/${eventId}/documents/${documentId}`,
    // Engagement console (FANHUB_ORG_ENGAGEMENT_ADMIN.md): the five cards and the Campaign Types rows.
    engagementOverview: "fanhub/org/engagement/overview",
    // PATCH the switches on one type: PREDICTION, VOTING or CHALLENGE.
    engagementType: (type: string) => `fanhub/org/engagement/types/${type}`,
    // A tab's cards and the school's campaigns: GET ?search=&status=&page=&limit= (≤ 100).
    engagementPredictions: "fanhub/org/engagement/predictions",
    engagementVoting: "fanhub/org/engagement/voting",
    engagementChallenges: "fanhub/org/engagement/challenges",
    // PATCH one campaign's switches (multiplier, threshold, hide numbers) or its status.
    predictionCampaign: (id: string) => `fanhub/org/prediction-campaigns/${id}`,
    votingCampaign: (id: string) => `fanhub/org/voting-campaigns/${id}`,
    challenge: (id: string) => `fanhub/org/challenges/${id}`,
    // Buy Tickets (FANHUB_TICKETS_ADMIN.md). The four cards and every ticket campaign.
    ticketOverview: "fanhub/org/tickets/overview",
    // GET lists every campaign (`data` is the list; ?status=&scheduleEventId=); POST creates one:
    // title, ticket types and games (a game sells through one campaign).
    ticketCampaigns: "fanhub/org/tickets/campaigns",
    // PATCH edits the title, status or the whole ticket-type list; DELETE deactivates it.
    ticketCampaign: (id: string) => `fanhub/org/tickets/campaigns/${id}`,
    // POST { scheduleEventIds } attaches more games (already attached: skipped; in another active campaign: 409).
    ticketCampaignGames: (campaignId: string) => `fanhub/org/tickets/campaigns/${campaignId}/games`,
    // DELETE detaches a game from a campaign (409 once tickets were sold for it).
    ticketCampaignGame: (campaignId: string, scheduleEventId: string) =>
      `fanhub/org/tickets/campaigns/${campaignId}/games/${scheduleEventId}`,
    // Sales list, newest first: GET ?campaignId=&scheduleEventId=&status=&search=&page=&limit=.
    ticketOrders: "fanhub/org/tickets/orders",
    // One game's tickets sold vs scanned at the gate, per ticket type.
    ticketGameAttendance: (scheduleEventId: string) => `fanhub/org/tickets/games/${scheduleEventId}/attendance`,
    // The Schedules table: GET ?search=&status=all|on-sale|not-on-sale|ended&page=&limit=.
    ticketGames: "fanhub/org/tickets/games",
    // The org's teams, grouped by sport department. teams[].id is the schoolTeamId the roster calls take.
    orgDepartments: "fanhub/org/departments",
    // A sport (department): POST orgDepartments adds one { name }; PATCH renames it.
    orgDepartment: (departmentId: string) => `fanhub/org/departments/${departmentId}`,
    // POST adds a team { sport, name, level?, gender? } (an unknown sport is created with it).
    orgTeams: "fanhub/org/teams",
    // PATCH edits a team: any of name, level, gender, sport (moves it to that sport).
    orgTeam: (teamId: string) => `fanhub/org/teams/${teamId}`,
    // A team's staff (coaches): GET ?schoolTeamId= lists them, POST adds one.
    rosterStaff: "fanhub/org/roster/staff",
    // One staff entry: PATCH edits it, DELETE removes it from the staff list.
    rosterStaffMember: (staffId: string) => `fanhub/org/roster/staff/${staffId}`,
    // POST invites the fan with the entry's email (again after a decline/withdraw/expiry);
    // DELETE withdraws a pending invitation.
    rosterStaffInvite: (staffId: string) => `fanhub/org/roster/staff/${staffId}/invite`,
    // A team's roster, read-only (players with their parents): GET ?schoolTeamId=. The coach adds them in the app.
    rosterPlayers: "fanhub/org/roster/players",
    // Add a player to a school team's roster: POST { firstName, lastName?, number? } (email comes at invite time).
    rosterSchoolTeamPlayers: (schoolTeamId: string) => `fanhub/org/roster/teams/${schoolTeamId}/players`,
    // One of them: PATCH { firstName?, lastName?, number?, position?, email?, phone? } edits, DELETE removes.
    rosterSchoolPlayer: (schoolTeamId: string, playerId: string) => `fanhub/org/roster/teams/${schoolTeamId}/players/${playerId}`,
    // Invite that player by email (POST { email }) or withdraw the pending invitation (DELETE).
    rosterSchoolPlayerInvite: (schoolTeamId: string, playerId: string) =>
      `fanhub/org/roster/teams/${schoolTeamId}/players/${playerId}/invite`,
    // A player's parents: POST { firstName, lastName?, phone? } adds one (email comes at invite time).
    rosterSchoolPlayerParents: (schoolTeamId: string, playerId: string) =>
      `fanhub/org/roster/teams/${schoolTeamId}/players/${playerId}/parents`,
    // One parent: PATCH { firstName?, lastName?, email?, phone? } edits, DELETE removes.
    rosterSchoolParent: (schoolTeamId: string, playerId: string, parentId: string) =>
      `fanhub/org/roster/teams/${schoolTeamId}/players/${playerId}/parents/${parentId}`,
    // Invite that parent by email (POST { email }) or withdraw the pending invitation (DELETE).
    rosterSchoolParentInvite: (schoolTeamId: string, playerId: string, parentId: string) =>
      `fanhub/org/roster/teams/${schoolTeamId}/players/${playerId}/parents/${parentId}/invite`,
    // Fans following a team, each tagged PLAYER / PARENT / STAFF / FAN: GET ?schoolTeamId=&page=&limit=.
    rosterFollowers: "fanhub/org/roster/followers",
    // DELETE: ends a fan's follow of the team (`followerId` is the follower's fan.id).
    rosterFollower: (followerId: string, schoolTeamId: string) =>
      `fanhub/org/roster/followers/${followerId}?schoolTeamId=${encodeURIComponent(schoolTeamId)}`,
    // Activations — the sponsor slots the org sells (FANHUB_ACTIVATIONS_FRONTEND.md).
    // GET: the slot list for the org's type (School vs Tournament list).
    activationCatalog: "fanhub/org/activations/catalog",
    // GET the inventory (404 = none yet), POST creates it, PUT saves the whole of it.
    activationInventory: "fanhub/org/activations",
    // A tournament has one inventory per event: GET/PUT the inventory with ?eventId=, and this lists the
    // events for the picker with each one's set-up status (FANHUB_ACTIVATIONS_EVENT_INVENTORIES_FRONTEND).
    activationEventInventory: (eventId: string) => `fanhub/org/activations?eventId=${encodeURIComponent(eventId)}`,
    activationEvents: "fanhub/org/activations/events",
    // Sponsor AI Agent: finds local businesses and drafts an email to each (FANHUB_SPONSOR_AI_FRONTEND.md).
    // GET ?eventId= (tournaments): what's missing before a search can start.
    // The sponsors shown on the organisation, with where each logo goes: GET ?status=ACTIVE&eventId=.
    orgSponsors: "fanhub/org/sponsor-packages/sponsors",
    sponsorAiReadiness: "fanhub/org/sponsor-ai/readiness",
    // GET ?eventId=: the 12 categories scored for the org, plus the radius options.
    sponsorAiCategories: "fanhub/org/sponsor-ai/categories",
    // POST starts a search (202); GET ?eventId=&page=&limit= lists them, newest first.
    sponsorAiRuns: "fanhub/org/sponsor-ai/runs",
    // GET one search, polled until it's final.
    sponsorAiRun: (id: string) => `fanhub/org/sponsor-ai/runs/${id}`,
    // GET ?status=&eventId=&page=&limit=: the drafts with every status's count.
    sponsorAiDrafts: "fanhub/org/sponsor-ai/drafts",
    // GET one draft, PATCH its subject / body.
    sponsorAiDraft: (id: string) => `fanhub/org/sponsor-ai/drafts/${id}`,
    // GET the package PDF the first email carries (application/pdf, not JSON); a conversation's id works too.
    sponsorAiPackagePdf: (id: string) => `fanhub/org/sponsor-ai/drafts/${id}/packages-pdf`,
    // POST { ids }: rejects them for good (the business is never drafted again).
    sponsorAiRejectDrafts: "fanhub/org/sponsor-ai/drafts/reject",
    // POST { ids }: queues the emails to the businesses (real emails, about 20 a minute).
    sponsorAiApproveDrafts: "fanhub/org/sponsor-ai/drafts/approve",
    // GET ?status=&search=&eventId=&page=&limit=: Sponsor Messages, the conversations whose first email went out.
    sponsorAiThreads: "fanhub/org/sponsor-ai/threads",
    // GET one conversation with every email and reply.
    sponsorAiThread: (id: string) => `fanhub/org/sponsor-ai/threads/${id}`,
    // POST: stops a conversation; follow-ups not sent yet are cancelled.
    sponsorAiStopThread: (id: string) => `fanhub/org/sponsor-ai/threads/${id}/stop`,
    // POST: the organisation answers the replies from now on; the agent's unsent answers are cancelled.
    sponsorAiTakeOverThread: (id: string) => `fanhub/org/sponsor-ai/threads/${id}/take-over`,
    // POST { body }: emails a reply in the same conversation (and takes over from the agent).
    sponsorAiReplyThread: (id: string) => `fanhub/org/sponsor-ai/threads/${id}/reply`,
    // POST: the agent answers the replies again, including one still unanswered.
    sponsorAiHandBackThread: (id: string) => `fanhub/org/sponsor-ai/threads/${id}/hand-back`,
    // Organiser agent (FANHUB_ORGANISER_AGENT_FRONTEND.md): the org's own AI agent on the FanHub AI page.
    // GET the on / off switch and the areas; PUT { enabled, disabledFamilies }.
    organiserAgentSettings: "fanhub/org/organiser-agent/settings",
    // GET the org's threads (only those with messages, newest first, up to 50); POST starts one.
    organiserAgentSessions: "fanhub/org/organiser-agent/sessions",
    // GET one thread with every message; DELETE removes it.
    organiserAgentSession: (id: string) => `fanhub/org/organiser-agent/sessions/${id}`,
    // POST { text, clientRequestId, optionId }: answers 202 at once; the reply comes on the socket.
    organiserAgentMessages: (id: string) => `fanhub/org/organiser-agent/sessions/${id}/messages`,
    // POST { decision: CONFIRM | CANCEL } for a change the agent previewed.
    organiserAgentConfirmation: (token: string) => `fanhub/org/organiser-agent/confirmations/${encodeURIComponent(token)}`,
    // Call booking (FANHUB_SPONSOR_AI_CALENDAR_FRONTEND.md): GET the organisation's calendar, DELETE disconnects it.
    sponsorAiCalendar: "fanhub/org/sponsor-ai/calendar",
    // POST { provider }: the Google / Microsoft sign-in link that connects the calendar (works 10 minutes).
    sponsorAiCalendarConnect: "fanhub/org/sponsor-ai/calendar/connect",
    // Sponsor app (sponsor token): find organisations, their packages, and activate one
    // (FANHUB_SPONSOR_PACKAGES_FRONTEND.md, FANHUB_SPONSOR_APP_INTEGRATION.md).
    sponsorFilters: "fanhub/sponsor-packages/filters",
    sponsorOrganizations: "fanhub/sponsor-packages/organizations",
    sponsorOrgEvents: (schoolId: string) => `fanhub/sponsor-packages/organizations/${schoolId}/events`,
    sponsorOrgPackages: (schoolId: string) => `fanhub/sponsor-packages/organizations/${schoolId}/packages`,
    sponsorActivations: "fanhub/sponsor-packages/activations",
    sponsorActivationCancel: (id: string) => `fanhub/sponsor-packages/activations/${id}/cancel`,
    // The cart: price it now, then activate every item at once, all or nothing
    // (FANHUB_SPONSOR_CART_GENDER_PHYSICAL_ASSETS_FRONTEND.md).
    sponsorCartQuote: "fanhub/sponsor-packages/activations/quote",
    sponsorCartActivate: "fanhub/sponsor-packages/activations/batch",
    // Paying for activations with Stripe (FANHUB_SPONSOR_PAYMENTS_FRONTEND.md). Saved methods: GET the types
    // with how many are saved and allowed; GET the list (directly in `data`) / POST one after Stripe confirmed
    // its SetupIntent; POST setup-intent { type } starts Stripe's form for one type.
    sponsorPaymentMethodOptions: "fanhub/sponsor-packages/payment-methods/options",
    sponsorPaymentMethods: "fanhub/sponsor-packages/payment-methods",
    sponsorPaymentMethodSetupIntent: "fanhub/sponsor-packages/payment-methods/setup-intent",
    // DELETE one (also in Stripe); PATCH it as its type's default; POST { descriptorCode } | { amounts } for a
    // bank account entered by hand.
    sponsorPaymentMethod: (id: string) => `fanhub/sponsor-packages/payment-methods/${id}`,
    sponsorPaymentMethodDefault: (id: string) => `fanhub/sponsor-packages/payment-methods/${id}/default`,
    sponsorPaymentMethodVerify: (id: string) => `fanhub/sponsor-packages/payment-methods/${id}/verify-microdeposits`,
    // Payments: GET the history (?status=&page=&limit=) and one (with its clientSecret while it waits); POST
    // { paymentIntentId } once Stripe is done in the browser; POST cancel while it still waits.
    sponsorPayments: "fanhub/sponsor-packages/payments",
    sponsorPayment: (id: string) => `fanhub/sponsor-packages/payments/${id}`,
    sponsorPaymentConfirm: (id: string) => `fanhub/sponsor-packages/payments/${id}/confirm`,
    sponsorPaymentCancel: (id: string) => `fanhub/sponsor-packages/payments/${id}/cancel`,
    // Campaign Planner (national and regional brands): POST, one plan across organisations; not saved, nothing bought.
    sponsorPlanRecommend: "fanhub/sponsor-packages/plans/recommend",
    // POST { prompt }: reads a campaign brief (any language) into the planner's form; nothing is saved.
    sponsorPlanPrompt: "fanhub/sponsor-packages/plans/prompt",
    // Purchased inventory (FANHUB_SPONSOR_PURCHASED_INVENTORY_FRONTEND.md). GET the slot chips with counts, and
    // the organisations with their packages and slots (?category=&catalogKeys=&page=&limit=).
    sponsorInventorySlots: "fanhub/sponsor-packages/inventory/slots",
    sponsorInventory: "fanhub/sponsor-packages/inventory",
    // The logo a slot shows (FANHUB_SPONSOR_BRAND_ASSETS_FRONTEND.md §5). PUT { catalogKey, assetId }: that logo
    // on the slot at every organisation; PUT { assetId } on one order line: that slot at one organisation.
    // { assetId: null, variant } removes the choice.
    sponsorInventoryLogos: "fanhub/sponsor-packages/inventory/logos",
    sponsorInventoryLineLogo: (lineId: string) => `fanhub/sponsor-packages/inventory/lines/${lineId}/logo`,
    // Sponsor templates (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §3). The gallery (GET ?group=&kind=&sport=&search=
    // &page=&limit=, published only; a sport also finds Multisport ones) and one template, prefilled for this
    // sponsor.
    sponsorTemplates: "fanhub/sponsor-templates",
    sponsorTemplate: (id: string) => `fanhub/sponsor-templates/${id}`,
    // The sponsor's designs: GET the list (paged), POST { templateId, sponsorName?, logoAssetId?, accent?, ink?,
    // base?, button? } saves one; the server draws its banner.
    sponsorTemplateDesigns: "fanhub/sponsor-templates/designs",
    // GET one, PATCH the six fields ({} redraws it on the template's newest version), DELETE (409 while live).
    sponsorTemplateDesign: (id: string) => `fanhub/sponsor-templates/designs/${id}`,
    // GET the bought slots the design fits; POST { orderLineIds } puts it live there (200 with a result per slot).
    sponsorTemplateDesignTargets: (id: string) => `fanhub/sponsor-templates/designs/${id}/targets`,
    sponsorTemplateDesignPublish: (id: string) => `fanhub/sponsor-templates/designs/${id}/publish`,
    // Where the sponsor's templates are or were live (?status=&schoolId=&templateId=&page=&limit=), and stopping one.
    sponsorTemplatePlacements: "fanhub/sponsor-templates/placements",
    sponsorTemplatePlacementStop: (id: string) => `fanhub/sponsor-templates/placements/${id}/stop`,
    // Engagement templates, Super Admin (FANHUB_SPONSOR_TEMPLATES_FRONTEND.md §2): what the studio offers (kinds,
    // sports, arcade games, limits), the list (?group=&kind=&status=&sport=&search=&page=&limit=) and POST a draft.
    engagementTemplateOptions: "fanhub/admin/engagement-templates/options",
    engagementTemplates: "fanhub/admin/engagement-templates",
    // GET one; PUT { name, sport, design, updatedAt? } saves it (409 when someone saved in between); DELETE a
    // draft that was never published.
    engagementTemplate: (id: string) => `fanhub/admin/engagement-templates/${id}`,
    // POST multipart background / poster / logo; DELETE one by slot (background or logo).
    engagementTemplateMedia: (id: string) => `fanhub/admin/engagement-templates/${id}/media`,
    engagementTemplateMediaSlot: (id: string, slot: "background" | "logo") =>
      `fanhub/admin/engagement-templates/${id}/media/${slot}`,
    engagementTemplateDuplicate: (id: string) => `fanhub/admin/engagement-templates/${id}/duplicate`,
    // POST: offers the current state to sponsors / hides it from them (live ones keep running).
    engagementTemplatePublish: (id: string) => `fanhub/admin/engagement-templates/${id}/publish`,
    engagementTemplateRetire: (id: string) => `fanhub/admin/engagement-templates/${id}/retire`,
    // Everything live or stopped, at every organisation, and switching one off.
    engagementTemplatePlacements: "fanhub/admin/engagement-templates/placements",
    engagementTemplatePlacementStop: (id: string) => `fanhub/admin/engagement-templates/placements/${id}/stop`,
    // Fundable Needs, organisation side (FANHUB_FUNDABLE_NEEDS_FRONTEND.md §4). GET what the create form
    // offers, the teams (?eventId= for a tournament), a school's games, the stat cards and the cards (paged).
    orgNeedOptions: "fanhub/org/needs/options",
    orgNeedTeams: "fanhub/org/needs/teams",
    orgNeedsSummary: "fanhub/org/needs/summary",
    orgNeedCards: "fanhub/org/needs/cards",
    // GET the needs (paged, ?status=&categoryCode=&subcategoryCode=), POST one.
    orgNeeds: "fanhub/org/needs",
    // GET one (with its sponsor payments and card history), PATCH it while spending is open.
    orgNeed: (id: string) => `fanhub/org/needs/${id}`,
    // POST: only before any sponsor has paid.
    orgNeedCancel: (id: string) => `fanhub/org/needs/${id}/cancel`,
    // POST, no body: answers the need with its updated card.
    orgNeedCardFreeze: (id: string) => `fanhub/org/needs/${id}/card/freeze`,
    orgNeedCardUnfreeze: (id: string) => `fanhub/org/needs/${id}/card/unfreeze`,
    // POST { nonce } from Stripe.js: the ephemeral key for Stripe Issuing Elements (show card details).
    orgNeedCardEphemeralKey: (id: string) => `fanhub/org/needs/${id}/card/ephemeral-key`,
    // Affiliate Program, sponsor side (the backend's merchant program, docs/endpoints/FANHUB_MERCHANT_*_FRONTEND.md).
    // Every write of the program answers the full overview. GET / (also before joining), PATCH { legalName?, website? }.
    merchantProgram: "fanhub/merchant-program",
    // GET the agreement text; POST { legalName, website?, agreementVersion, acceptAgreement: true }.
    merchantAgreement: "fanhub/merchant-program/agreement",
    merchantJoin: "fanhub/merchant-program/join",
    // POST { agreementVersion, acceptAgreement: true } once the agreement changed.
    merchantAgreementAccept: "fanhub/merchant-program/agreement/accept",
    // GET the sponsor's locations with their on/off state (?page&limit&search&status); PATCH { isActive?, timezone? }.
    merchantLocations: "fanhub/merchant-program/locations",
    merchantLocation: (sponsorLocationId: string) => `fanhub/merchant-program/locations/${sponsorLocationId}`,
    // PUT { visa?, mastercard?, amex? } a store's merchant IDs from its card processor; null removes one
    // (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §4.3). Answers the store.
    merchantLocationMids: (sponsorLocationId: string) => `fanhub/merchant-program/locations/${sponsorLocationId}/mids`,
    // Organizations (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §2): search every organization for the offer form
    // (?search&brandLocationIds&sort&page&limit); GET my links (?status) for the Overview's count. Organizations are
    // picked on offers only, so the filter choices and removing a link aren't used.
    merchantOrganizations: "fanhub/merchant-program/organizations",
    merchantAssociations: "fanhub/merchant-program/associations",
    // Offers (FANHUB_MERCHANT_OFFERS_FRONTEND.md): GET the form's choices; GET the list (?status&search) or POST one.
    merchantOfferOptions: "fanhub/merchant-program/offers/options",
    merchantOffers: "fanhub/merchant-program/offers",
    merchantOffer: (offerId: string) => `fanhub/merchant-program/offers/${offerId}`,
    // PATCH the draft, POST: start a draft from the live version, DELETE: discard it.
    merchantOfferDraft: (offerId: string) => `fanhub/merchant-program/offers/${offerId}/draft`,
    merchantOfferPreflight: (offerId: string) => `fanhub/merchant-program/offers/${offerId}/preflight`,
    // POST: publish ({ attestContent: true }), pause, resume, archive.
    merchantOfferAction: (offerId: string, action: "publish" | "pause" | "resume" | "archive") =>
      `fanhub/merchant-program/offers/${offerId}/${action}`,
    // Card purchases (FANHUB_MERCHANT_CARD_LINKED_FRONTEND.md §6): purchases fans made with a linked card at the
    // merchant's stores (?page&limit&status&sponsorLocationId&from&to). They replaced the QR codes and receipts,
    // whose routes answer 410 since 9 Dec 2026.
    merchantCardPurchases: "fanhub/merchant-program/card-purchases",
    // Statements (FANHUB_MERCHANT_STATEMENTS_FRONTEND.md §4): the months, one with its schools, its entries.
    merchantStatements: "fanhub/merchant-program/statements",
    merchantStatement: (statementId: string) => `fanhub/merchant-program/statements/${statementId}`,
    merchantStatementEntries: (statementId: string) => `fanhub/merchant-program/statements/${statementId}/entries`,
    // Billing (FANHUB_MERCHANT_BILLING_FRONTEND.md): GET balance, hold, auto-charge progress and autopay; GET the
    // autopay terms; PUT { paymentMethodId, termsVersion } sets or changes the autopay method (it's required:
    // DELETE answers 410); the invoices, and POST …/retry to charge a failed one again.
    merchantBilling: "fanhub/merchant-program/billing",
    merchantAutopayTerms: "fanhub/merchant-program/billing/autopay-terms",
    merchantAutopay: "fanhub/merchant-program/billing/autopay",
    merchantInvoices: "fanhub/merchant-program/invoices",
    merchantInvoice: (invoiceId: string) => `fanhub/merchant-program/invoices/${invoiceId}`,
    merchantInvoiceRetry: (invoiceId: string) => `fanhub/merchant-program/invoices/${invoiceId}/retry`,
    // Affiliate Program, organisation side (FANHUB_MERCHANT_SCHOOLS_FRONTEND.md §3), read only: the overview and
    // the merchants that put the organization on an offer (GET ?status&search&page&limit).
    orgMerchantProgram: "fanhub/org/merchant-program",
    orgMerchants: "fanhub/org/merchant-program/merchants",
    // Fundable Needs, sponsor side (FANHUB_FUNDABLE_NEEDS_FRONTEND.md §5). GET the open needs (paged) and the
    // Browse stat cards, the needs this sponsor has funded, and where their money went on one need.
    sponsorNeeds: "fanhub/sponsor-needs",
    // The switched-on categories with their subcategories (the filter chips): the array itself in `data`.
    sponsorNeedCategories: "fanhub/sponsor-needs/categories",
    sponsorNeedsSummary: "fanhub/sponsor-needs/summary",
    sponsorFundedNeeds: "fanhub/sponsor-needs/funded",
    sponsorNeedUtilization: (needId: string) => `fanhub/sponsor-needs/${needId}/utilization`,
    // POST { amountCents, brandDisplay, note } with an Idempotency-Key: starts a Stripe payment (clientSecret);
    // then POST { paymentIntentId } to confirm once Stripe is done.
    sponsorNeedContributions: (needId: string) => `fanhub/sponsor-needs/${needId}/contributions`,
    sponsorContributionConfirm: (contributionId: string) =>
      `fanhub/sponsor-needs/contributions/${contributionId}/confirm`,
    // Sponsor sign-up and profile (FANHUB_SPONSOR_SIGNUP_PROFILE_FRONTEND.md). GET, no token: sponsor
    // types, categories, the password and logo rules, and the paths of the legal documents.
    sponsorSignupOptions: "fanhub/sponsor-auth/options",
    // POST multipart, no token; called by the /api/auth/sponsor-signup route handler, which keeps the tokens.
    sponsorSignup: "fanhub/sponsor-auth/signup",
    proxyAuthSponsorSignup: "/api/auth/sponsor-signup",
    // GET the profile (account, brand, locations, store lookup progress); PATCH it (JSON, or multipart with a logo).
    sponsorProfile: "fanhub/sponsor-profile",
    // GET the locations, POST one; PATCH / DELETE one by id.
    sponsorLocations: "fanhub/sponsor-profile/locations",
    sponsorLocation: (id: string) => `fanhub/sponsor-profile/locations/${id}`,
    // The sponsor's logos (FANHUB_SPONSOR_BRAND_ASSETS_FRONTEND.md §4). GET the rules per kind and the slot →
    // kind map; GET the logos with a state per kind, POST one (multipart: file, variant, name?, isDefault?).
    sponsorBrandAssetOptions: "fanhub/sponsor-profile/brand-assets/options",
    sponsorBrandAssets: "fanhub/sponsor-profile/brand-assets",
    // PUT { mainLogo: "LANDSCAPE" | "CIRCULAR" }: which logo the white logo and icon follow; answers GET /'s body.
    sponsorBrandAssetMainLogo: "fanhub/sponsor-profile/brand-assets/main-logo",
    // PATCH { name?, isDefault?: true }; DELETE.
    sponsorBrandAsset: (id: string) => `fanhub/sponsor-profile/brand-assets/${id}`,
    // PUT multipart { file }: a new image, same id.
    sponsorBrandAssetFile: (id: string) => `fanhub/sponsor-profile/brand-assets/${id}/file`,
    // POST, no body: makes the white logo and icon again from a landscape logo (400 while the main logo is circular); answers the list.
    sponsorBrandAssetGenerate: (id: string) => `fanhub/sponsor-profile/brand-assets/${id}/generate`,
    // A logo's public link (no token): a redirect to its file on S3. `proxySponsorLogo` is our own Next route that
    // fetches it on the server and answers the image same-origin, so the logo editor can draw it on a canvas
    // (S3 doesn't let the browser read it there).
    sponsorLogoLink: (assetId: string) => `fanhub/sponsor-logos/${assetId}`,
    proxySponsorLogo: (assetId: string) => `/api/sponsor-logos/${assetId}`,
    // Finding the brand's other stores on request (FANHUB_SPONSOR_LOCATION_FETCH_FRONTEND.md): POST starts one
    // (202), the list is the 20 latest (directly in `data`), and one fetch comes with its locations per area.
    sponsorLocationsFetch: "fanhub/sponsor-profile/locations/fetch",
    sponsorLocationFetches: "fanhub/sponsor-profile/locations/fetches",
    sponsorLocationFetch: (runId: string) => `fanhub/sponsor-profile/locations/fetches/${runId}`,
    // Our own Next routes (plain fetch, no token) for the Fetch locations picker: every city of a US state
    // (built at build time), and the city and state of a ZIP code. Served from the `zipcodes` package.
    usPlacesCities: (state: string) => `/api/us-places/cities/${state}`,
    usPlacesZip: (zip: string) => `/api/us-places/zip/${zip}`,
    // The organisation's own view (organiser token): its packages as sponsors see them (?eventId= for a
    // tournament), its events, and who activated what.
    orgSponsorPackages: "fanhub/org/sponsor-packages/packages",
    orgSponsorEvents: "fanhub/org/sponsor-packages/events",
    orgSponsorActivations: "fanhub/org/sponsor-packages/activations",
    // GET ?eventId= / PUT { eventId?, packages: [{ tier, maxPriceCents | null }] }: the max price per package and
    // the parts it's cut into (FANHUB_SPONSOR_PACKAGE_SPLITS_FRONTEND.md §2).
    orgSponsorPackageSplits: "fanhub/org/sponsor-packages/splits",
    // Recognition & Fan Wall: fans' photobooth images and the wall the org builds from them
    // (FANHUB_ORG_PHOTOBOOTH_FAN_WALL_FRONTEND.md).
    // Recognitions (FANHUB_ORG_RECOGNITIONS_FRONTEND.md): the read-only templates (?category=&template=),
    // and the recognitions — GET list (?status=&category=&template=&page=&limit=) / POST create.
    recognitionWallTemplates: "fanhub/org/recognition-wall-templates",
    recognitions: "fanhub/org/recognitions",
    // GET one, PATCH (full body, same as create), DELETE (soft).
    recognition: (id: string) => `fanhub/org/recognitions/${id}`,
    photoboothJobs: "fanhub/org/photobooth/jobs",
    // POST { photoboothJobId } marks a completed image REJECTED (FANHUB_ORG_PHOTOBOOTH_FAN_WALL_FRONTEND.md).
    photoboothJobsReject: "fanhub/org/photobooth/jobs/reject",
    fanWall: "fanhub/org/fan-wall",
    fanWallItems: "fanhub/org/fan-wall/items",
    fanWallItem: (itemId: string) => `fanhub/org/fan-wall/items/${itemId}`,
    fanWallReorder: "fanhub/org/fan-wall/reorder",
    // Photos fans upload from the app: the review queue, and accept (adds it to the wall) / reject.
    fanWallDrafts: "fanhub/org/fan-wall/drafts",
    fanWallDraftAccept: (draftId: string) => `fanhub/org/fan-wall/drafts/${draftId}/accept`,
    fanWallDraftReject: (draftId: string) => `fanhub/org/fan-wall/drafts/${draftId}/reject`,
    // Messages — the org chats with the people of its teams (FANHUB_ORG_CHAT_ADMIN.md).
    // Who can be messaged, per tab (players / parents / staff / followers): GET ?tab=&search=.
    orgChatTeamMembers: (schoolTeamId: string) => `fanhub/org/chat/teams/${schoolTeamId}/members`,
    // The same for a tournament's event team (FANHUB_ORG_TOURNAMENT_CHAT_ADMIN.md).
    orgChatFanHubTeamMembers: (fanHubTeamId: string) => `fanhub/org/chat/fanhub-teams/${fanHubTeamId}/members`,
    // The org's conversations, newest activity first: GET ?schoolTeamId= (all teams without it).
    orgChatConversations: "fanhub/org/chat/conversations",
    // POST opens (or reuses) a direct chat with one fan of the team.
    orgChatDirect: "fanhub/org/chat/conversations/direct",
    // POST creates a group with a tab, everyone (ALL) or chosen fans (CUSTOM). Not idempotent.
    orgChatGroup: "fanhub/org/chat/conversations/group",
    orgChatConversation: (id: string) => `fanhub/org/chat/conversations/${id}`,
    // GET ?limit=&before= pages back (each page oldest first); POST sends as the org.
    orgChatMessages: (id: string) => `fanhub/org/chat/conversations/${id}/messages`,
    // POST marks the conversation read, so its unreadCount drops to 0.
    orgChatRead: (id: string) => `fanhub/org/chat/conversations/${id}/read`,
    // Setup Wizard — wire these when backend is ready
    saveSchedule: "setup/schedule",
    saveActivations: "setup/activations",
    publishHub: "setup/publish",
    connectPlatform: (platform: string) => `setup/connect/${platform}`,
  },
};
