# Sponsors redesign: what the backend needs (request, 24 Dec 2026)

The school admin's Sponsors page (DimeDroppers-FanHub-Admin) is rebuilt to the new Figma designs, 16.1 to 16.6c. Some of the design already runs on the API. Four parts can't work until the backend adds them, and two more would be faster with backend help. Until then, those parts run on sample data or show "Coming soon".

Checked against backend `origin/main` at `bbc2063f` ("Merge PR #807 fanhub-schedule", 22 Dec 2026). Paths are relative to `backend/`. The API base is `/api/v1`. Every new school endpoint below sits behind `fanhubOrgAuthMiddleware()` and takes the school from the token, like the existing `/fanhub/org/sponsor-packages/*` routes (`src/routes/fanhubOrgSponsorPackage.routes.ts`).

The endpoint names and shapes below are suggestions. Choose your own names: the admin adapts to whatever ships. The **Questions** section lists the product decisions that block a few of them.

## Summary

| # | Ask | Need | Figma frames | Admin today |
|---|---|---|---|---|
| 1 | Add a sponsor by hand (for the Sponsor AI agent) | Needed | 16.5, 16.5b | Save Sponsor checks the form, then says "Saving sponsors is coming soon." |
| 2 | Artwork for sold physical assets: upload, review, installed | Needed | 16.3, 16.4a–e | Sample data (10 assets, 5 sponsors) |
| 3 | Add-ons the school manages: price, status, order | Needed | 16.6, 16.6b, 16.6c | Sample data (14 add-ons) |
| 4 | Edit a package: For sale, price, description, placements | Needed | 16.2 Edit package, 16.2 Add placement open | Only the max price saves; the rest says "Coming soon"; the Add Placement menu isn't built |
| 5 | `search` on the sponsorships list | Would help | 16.1 | Searches only the rows on the page shown |
| 6 | Totals for the Sponsorships stat tiles and summary cards | Would help | 16.1 | Added up in the browser from up to 100 active sponsorships |

## Already works (no change needed)

| Endpoint | What it powers |
|---|---|
| `GET /fanhub/org/sponsor-packages/activations?status=&page=&limit=` | Sponsorships table: sponsor, package, event, value, status; All / Active / Expired / Cancelled tabs |
| `GET /fanhub/org/sponsor-packages/sponsors?status=ALL` | Sponsor logos in the table and the Top sponsors card |
| `GET /fanhub/org/sponsor-packages/packages[?eventId=]` | The three package cards (price, per-game total, placements) and the physical assets for sale (spots left, price) |
| `GET` / `PUT /fanhub/org/sponsor-packages/splits` | "Max price per sponsor" in the Edit package form |
| `GET /fanhub/org/sponsor-packages/events` | The tournament event picker |
| `GET /fanhub/org/activations` (Inventory) | "Add Package" on a package with no placements switched on opens Inventory |

---

## 1. Add a sponsor by hand (needed)

**In the design (16.5, 16.5b):** an "Add Sponsor" button in the Sponsors header opens a form with three cards and a side card.

- **Sponsor information:** Sponsor / company name *, Business type / industry * (select), Sponsor logo (PNG or SVG, drag and drop; helper: "Fans see it next to your school logo on banners. PNG or SVG with a transparent background works best.").
- **Address:** Address 1, Address 2, Country (United States, Canada), City, State (2 letters), ZIP.
- **Contact information:** Primary contact name, Job title, Email address, Phone number, Website (optional).
- **"What happens next?" card:** "The Dime Sponsor AI Agent will use this information to research the company, build a detailed profile, and identify the best sponsorship opportunities for your school."

So an admin-added sponsor is a **prospect for the Sponsor AI agent**, not a paying sponsor. The admin's validation is in `components/organization/sponsors/add-sponsor/schema/index.ts`.

**Today:**

- `FanHubSponsorProspect` (`prisma/schema.prisma:23069`) already has `name, category, address, city, state, zipCode, website, phone`. Contacts live in `FanHubSponsorContact` (`:23110`: `name, title, email, phone, isPrimary, source`).
- A prospect can only come from an AI run: `runId` and `googlePlaceId` are required, and `@@unique([schoolId, scopeKey, googlePlaceId])`. No route creates one by hand (`src/routes/fanhubOrgSponsorAi.routes.ts`).
- There's no logo field on a prospect and no industry list endpoint. The admin uses a fixed list for now: Apparel, Automotive, Banking & Finance, Food & Beverage, Healthcare, Insurance, Real Estate, Restaurant, Retail, Technology, Other. `GET /fanhub/org/sponsor-ai/categories` may be the right source; please confirm.

**Suggested change:**

1. Allow a manual prospect. Either make `runId` / `googlePlaceId` nullable and add a `source` (`AI_RUN | MANUAL`), or attach manual ones to a per-school "manual" run. Keep the uniqueness rule for AI rows only.
2. Add `logoUrl` / `logoKey` and `address2`, `country` to the prospect. Reuse the upload middleware pattern of `uploadFanhubSponsorLogo` (`src/middlewares/uploadFanhubSponsorLogo`).
3. Add `POST /fanhub/org/sponsor-ai/prospects` as multipart (`logo` file plus the fields below). It creates the prospect and its primary contact (`source: MANUAL`), queues the agent's research, and answers the prospect as the existing prospect/thread views show it.

   ```json
   {
     "name": "Bayou Subs",
     "category": "Restaurant",
     "address1": "120 River Road", "address2": "Suite 4",
     "country": "US", "city": "Jacksonville", "state": "FL", "zipCode": "32256",
     "contact": { "name": "Dana Ellis", "title": "Marketing Manager", "email": "dana@bayousubs.com", "phone": "5551234567" },
     "website": "https://www.bayousubs.com"
   }
   ```

   Required: `name`, `category`. Everything else is optional. Errors: 400 with a field message (the admin shows it under the field); 409 if the school already has this prospect (same name and ZIP, or same website).

---

## 2. Artwork for sold physical assets (needed)

**In the design:**

- **Physical Assets tab (16.3):** a table of the school's sold physical assets. Columns:
  - asset name with "type · size";
  - sponsor logo;
  - artwork thumbnail and file name, or "Not uploaded yet" with a due date;
  - status chip;
  - View.
- **Asset page (16.4a–e)**, one design per status:
  - a progress bar: Bought → Artwork uploaded → Approved → Installed;
  - the artwork preview with its file name, "PNG · 1.1 MB · 1800 × 900 px · Uploaded Nov 2, 2026";
  - automatic checks, each a pass or a warning, e.g. "Panels match the 10 × 10 ft canopy template", "72 dpi at print size, 150 dpi recommended", "Readable at a distance";
  - a details card: sponsor, package, bought date, runs during, installed date.

| Status (chip) | Admin actions in the design |
|---|---|
| Awaiting Artwork | Remind Sponsor To Upload |
| Needs Your Review | Request Changes (with a note), Approve Artwork |
| Changes Requested (shows the school's note) | Remind Sponsor To Upload |
| Approved | Mark As Installed |
| Installed (shows the date) | none |

**Today:**

- Physical asset sales are orders with `kind: PHYSICAL_ASSET` and `physicalAssetActivationId` (`FanHubSponsorPackageOrder`, `prisma/schema.prisma:22011`). One asset can sell to up to `maxSponsors` sponsors, so **artwork belongs to the order**, not to the asset.
- `FanHubActivation` (`:22206`) has no image or artwork fields. Its `size` is free text up to 40 characters ("10 ft × 10 ft").
- The DAN experiential artwork routes (`src/routes/dan.routes.ts:918–932`) use main-app roles, so a Fan Hub school token gets 403. Nothing in Fan Hub covers artwork, approval or "installed".

**Suggested change:**

1. **New model,** one row per physical asset order:

   ```prisma
   enum FanHubSponsorArtworkStatus { AWAITING  IN_REVIEW  CHANGES_REQUESTED  APPROVED  INSTALLED }

   model FanHubSponsorArtwork {
     id          String   @id @default(uuid())
     orderId     String   @unique            // FanHubSponsorPackageOrder, kind PHYSICAL_ASSET
     status      FanHubSponsorArtworkStatus @default(AWAITING)
     dueAt       DateTime?
     s3Key       String?
     fileName    String?
     mimeType    String?
     sizeBytes   Int?
     width       Int?                        // pixels
     height      Int?
     uploadedAt  DateTime?
     checks      Json?                       // [{ code, ok, message }]
     changeNote  String?                     // the school's note when it asks for changes
     reviewedAt  DateTime?
     remindedAt  DateTime?
     installedAt DateTime?
     createdAt   DateTime @default(now())
     updatedAt   DateTime @updatedAt
   }
   ```

   Create it as `AWAITING` when a physical asset order becomes `ACTIVE`.
2. **Sponsor side:** `POST /fanhub/sponsor-packages/activations/:id/artwork`, multipart, PDF / PNG / JPG / SVG. It stores the file, reads the pixel size, runs the checks and sets `IN_REVIEW`. Re-upload is allowed while `AWAITING`, `IN_REVIEW` or `CHANGES_REQUESTED`. The sponsor-side screen isn't designed yet; the school side needs this to have anything to review.
3. **School side:**
   - `GET /fanhub/org/sponsor-packages/physical-assets?status=&page=&limit=`: the sold physical asset orders, each with `artwork` (status, file name, a signed thumbnail/preview URL, meta, checks, due, note, dates) and the sponsor's name and logo.
   - `GET /fanhub/org/sponsor-packages/physical-assets/:orderId`: one order, the same shape.
   - `POST …/physical-assets/:orderId/artwork/approve`: `IN_REVIEW → APPROVED`.
   - `POST …/physical-assets/:orderId/artwork/request-changes` with `{ "note": "1–500 chars" }`: `IN_REVIEW → CHANGES_REQUESTED`; tell the sponsor.
   - `POST …/physical-assets/:orderId/artwork/remind`: e-mail or notify the sponsor; allowed in `AWAITING` and `CHANGES_REQUESTED`; at most once per 24 hours (429 otherwise).
   - `POST …/physical-assets/:orderId/installed` with `{ "installedAt"?: "YYYY-MM-DD" }`: `APPROVED → INSTALLED`.
   - A wrong state answers 409 with a message the admin shows.
4. **Checks:**
   - Template match: the aspect ratio against the asset's size.
   - DPI at print size: pixel width ÷ (print width in inches); warn under 150.
   - Readable at a distance: e.g. the smallest text height; skip it if it can't be measured.

   For the first two, the asset's size needs to be structured (width and height with a unit), not only the free-text `size`.

---

## 3. Add-ons the school manages (needed)

**In the design (16.6, 16.6b, 16.6c):** an "Add Add-On" button in the Sponsors header opens the Add-ons page. It has:

- **Stat tiles:**
  - Total Package Options 14 (All time);
  - Active Options 12 (85.7% of total);
  - Inactive Options 2 (14.3% of all options);
  - Average Price $288.50 (Across all active options).
- **Controls:** All Options / Active / Inactive tabs, a search, Filters, 10 per page.
- **Each row:**
  - a drag handle;
  - name and description;
  - price ($250);
  - a status pill that opens Active / Inactive (16.6c);
  - display order;
  - "Used in 8 packages";
  - a menu with Edit Add-On and Delete Add-On (16.6b).
- An "About add-ons" card at the bottom.

**Today:**

- Add-ons are the fixed `ADD_ON` catalog category (`src/constants/fanhubActivation.ts`). The base value is `ADD_ON: 5` (`:140`).
- A school can only switch each one on or off (`isAvailableForSponsors`) through `PUT /fanhub/org/activations` (`src/validations/fanhubOrgActivation.schema.ts:63`).
- Name, value and size are refused for anything but physical assets: `ONLY_PHYSICAL_ASSET_EDITABLE`, `src/services/fanhubOrg/fanhubOrgActivation.service.ts:508`.
- Add-ons are sold only inside the three package tiers, never on their own. There's no price, status, order or "used in" count per add-on.

**Suggested change** (after the questions below are answered):

- `GET /fanhub/org/add-ons?status=ACTIVE|INACTIVE&search=&page=&limit=` answers:

  ```json
  {
    "items": [{ "id": "…", "name": "Physical Signature", "description": "Your logo on a sign at the venue",
                "priceCents": 25000, "status": "ACTIVE", "displayOrder": 1, "packageCount": 8 }],
    "stats": { "total": 14, "active": 12, "inactive": 2, "averageActivePriceCents": 28850 },
    "pagination": { "page": 1, "limit": 10, "total": 14, "totalPages": 2 }
  }
  ```

  `stats` counts the whole list, not the page.
- `POST /fanhub/org/add-ons` with `{ name, description, priceCents, status }`; `PATCH /fanhub/org/add-ons/:id` (any of those fields); `DELETE /fanhub/org/add-ons/:id`. Refuse the delete with 409 while an active package uses it.
- `PUT /fanhub/org/add-ons/order` with `{ "ids": ["…", "…"] }`: the full new order.
- One way to build this: let `ADD_ON` activations take `customName`, `description`, `value` and `sortOrder` like physical assets do (lift the `ONLY_PHYSICAL_ASSET_EDITABLE` rule for them), with `isAvailableForSponsors` as Active / Inactive.

---

## 4. Edit a package (needed)

**In the design (16.2 Edit package, 16.2 Add placement open):** "Edit Package" opens a form inside the package card. It has:

- a **For Sale** switch;
- **Price per game** * ("21 games · $525.00 in total");
- **Description** * (up to 250 characters);
- **Included (5):** placements, each with name, phase and "$5.00 per game", a drag handle and a delete button;
- **+ Add Placement:** opens a menu of placements grouped by Pre Game / Live / Post Game / Add-Ons, with checkboxes and per-game prices, and an "Add 2 Placements" button;
- **Max price per sponsor:** this field already works;
- Cancel and Save Package.

**Today:**

- The three tiers are fixed. `FanHubSponsorPackageTemplate` (`prisma/schema.prisma:21982`) is seeded from `src/constants/fanhubSponsorPackage.ts:75–170`, and nothing in `src/` writes to it.
- A package's slots are its template's catalog items that the school switched on in Inventory. The price is computed from those slot values × games (`src/services/fanhubSponsorPackage/fanhubSponsorPackagePricing.ts`).
- The only per-school package setting is the max price: `FanHubSponsorPackageSplitSetting` (`:22165`), saved by `PUT /fanhub/org/sponsor-packages/splits`.

**Suggested change:**

1. Store per-school package settings next to the split setting (same `schoolId` + `scopeKey` + `tier`): `isForSale`, `pricePerGameCents` (null = computed as today), `description` (null = Dime's), and the ordered list of included activation ids (null = the template's).
2. Add `PUT /fanhub/org/sponsor-packages/packages/:tier` with `{ eventId?, isForSale, pricePerGameCents | null, description | null, activationIds: [] }`. It answers the package as `GET /packages` does, so the card shows what sponsors will see. It could also take `maxPriceCents`, so Save Package is one call.
3. `GET /packages` returns `isForSale` and the school's description and price when set. A package that isn't for sale isn't offered to sponsors (a new `unavailableReason`, e.g. `NOT_FOR_SALE`).
4. **The Add Placement menu:** list the placements the school can add, with phase and per-game value. If any switched-on activation may join any tier, `GET /fanhub/org/activations` already has what the menu needs. If only template slots may, add the allowed list to `GET /packages`.

---

## 5. `search` on the sponsorships list (would help)

**In the design (16.1):** a Search field above the Sponsorships table.

**Today:**

- `GET /fanhub/org/sponsor-packages/activations` takes only `status`, `page` and `limit` (`src/validations/fanhubSponsorPackage.schema.ts:204`), with a fixed sort of `activatedAt desc`.
- The list is built in `FanhubSponsorPackageActivationService.list` (`src/services/fanhubSponsorPackage/fanhubSponsorPackageActivation.service.ts:537`).

**Suggested change:**

- Add `search` (trimmed, up to 120 characters, case-insensitive). It matches the sponsor's name or brand name, `packageName` and `eventName`.
- While you're there, it would help to add the sponsor's logo URL on each item (`sponsor.logoUrl`). The admin then needs no second call to `/sponsors` for the logos.

---

## 6. Totals for the Sponsorships summary (would help)

**In the design (16.1):**

- **Four stat tiles:**
  - Active Sponsorships (packages and physical assets);
  - Active Value (dollars, of the active ones);
  - Sponsors (with an active sponsorship);
  - Physical Assets (active).
- **Two cards under the table:**
  - "Sponsorship breakdown": active count per package and physical assets;
  - "Top sponsors by value": the top 3 by active value, with logo and View All.

**Today:** there's no stats endpoint. The admin loads `activations?status=ACTIVE&limit=100` and adds up the totals itself, so a school with more than 100 active sponsorships would show low numbers.

**Suggested change:** add `GET /fanhub/org/sponsor-packages/activations/summary[?eventId=]`, which answers:

```json
{
  "activeCount": 5,
  "activeValueCents": 462000,
  "activeSponsorCount": 5,
  "activePhysicalAssetCount": 1,
  "byPackage": [{ "tier": "COMMUNITY_PARTNER", "name": "Community Partner", "count": 2 },
                { "tier": null, "name": "Physical Assets", "count": 1 }],
  "topSponsors": [{ "name": "Harbor Point Credit Union", "logoUrl": "https://…", "activeValueCents": 180000 }]
}
```

`topSponsors` holds at most 3. Group by sponsor account (`sponsorFanHubUserId`, else `sponsorUserId`, else `danSponsorId`).

---

## Questions (product decisions)

1. **Add sponsor:** is a manually added sponsor only a Sponsor AI prospect (as the "What happens next?" card says), or should it also appear in the Sponsorships list?
2. **Artwork due date:** who sets it? For example, a number of days before the event or season starts, or set by the school per asset.
3. **Physical asset and package:** the design shows a package on each sold physical asset ("Package: Community Partner"). In the backend a physical asset is always its own order, so the admin shows the asset type there. Should physical assets ever come with a package?
4. **Add-ons:** what is an add-on's price for: per game, per season, or one-off? Can a sponsor buy one on its own, or only inside a package ("Used in 8 packages")?
5. **Package edits:** may a school add any switched-on placement to any tier, or only the placements Dime's template allows?

## Admin files that will switch to the API

| Ask | Files (DimeDroppers-FanHub-Admin) |
|---|---|
| 1 | `components/organization/sponsors/add-sponsor/index.tsx`, `…/add-sponsor/schema/index.ts` |
| 2 | `components/organization/sponsors/physical-assets/` (`index.tsx`, `assets-table`, `asset-detail`, `request-changes-dialog`; `data/index.ts` is the sample data to delete) |
| 3 | `components/organization/sponsors/add-ons/index.tsx`; `add-ons/data/index.ts` is the sample data to delete |
| 4 | `components/organization/sponsors/package-card/index.tsx`, `…/packages-preview/index.tsx` |
| 5, 6 | `components/organization/sponsors/sponsorships-list/index.tsx`, `…/sponsorship-summary/index.tsx` |
