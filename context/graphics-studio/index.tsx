"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Artwork } from "@/utils/graphics-studio/art";
import { loadPhotoGroup, PHOTO_GROUPS, type PhotoGroup, type SamplePhotos } from "@/utils/graphics-studio/assets";
import { Brands } from "@/utils/graphics-studio/brands";
import * as Campaigns from "@/utils/graphics-studio/campaigns";
import type { CampaignDesign, CampaignKit } from "@/utils/graphics-studio/campaigns";
import { readProject } from "@/utils/graphics-studio/campaign-export";
import { Catalog } from "@/utils/graphics-studio/catalog";
import { loadArtworkFonts } from "@/utils/graphics-studio/fonts";
import { CAMPAIGN_GROUPS, clearedFilters, initialLibrary, isBrand, slug, type KitKind, type LibraryState, type StudioTab } from "@/utils/graphics-studio/library";
import { loadMobileRuntime } from "@/utils/graphics-studio/mobile-runtime";
import { exposeForParity } from "@/utils/graphics-studio/parity-hook";
import { Partner } from "@/utils/graphics-studio/partner";
import { ACTIVE_KIT, ACTIVE_SCHOOL, FAVORITES, openStore, storeIsOpen, storeRequest, type KitRecord, type PrefRecord, type SavedDesign } from "@/utils/graphics-studio/store";
import { loadOptions, loadTemplates, type TemplateFiles } from "@/utils/graphics-studio/templates";
import type { EngagementTemplate, TemplateOptions } from "@/utils/types/engagement-templates";

// The Graphics Studio's shared state: what the original keeps in globals (the library's filters, the saved
// kits, designs and favourites, the sample photos and the toast). Mounted once around the studio.

interface Toast {
  text: string;
  visible: boolean;
  // The original has two toasts in one box: the library's ("visible") and the campaign editor's ("show"),
  // which sits a little differently.
  kind: "visible" | "show";
}

// The studio's one dialog (the original's <dialog id="modal">): a title, a body, and what to do when it closes.
export interface StudioDialogState {
  title: string;
  body: ReactNode;
  onClose?: () => void;
  // The mobile preview: a narrower dialog that fills a phone's screen.
  phone?: boolean;
  // No close button (while an export is being prepared).
  hideClose?: boolean;
  // A problem shown in red at the top of the body.
  error?: string;
  // A new number for every dialog shown, so the same dialog shown again opens afresh.
  serial: number;
}

// The campaign open in the editor: its design, the template on the backend it came from (none for a new one,
// from "Open project" or a Partner Offer), and what to show first.
export interface OpenCampaign {
  design: CampaignDesign;
  template?: EngagementTemplate;
  // The fingerprints of the template's logo and background, to tell on save whether they changed.
  files?: TemplateFiles;
  // Opened from a card's menu straight into the mobile preview or the export list, or from a Partner Offer
  // (then on the Setup tab, already marked as changed).
  start?: "preview" | "export" | "setup";
  dirty?: boolean;
}

// The library's own dialog (Help, and later Brand kit and the Brands and Sports editor's): the original draws
// these itself in a box over the page, separately from the campaign editor's <dialog>.
export interface SheetState {
  title: string;
  body: ReactNode;
  footer?: ReactNode;
  // The Brand kit dialog (wide, in two columns) or a Partner Offer's mobile preview.
  variant?: "brand" | "demo";
  // While files are being made: no close button, and Escape or a click outside does nothing.
  busy?: boolean;
  // Runs whenever the dialog closes.
  onClose?: () => void;
  // Shown again with one thing changed (a logo, a colour): the body stays scrolled where it was.
  keepScroll?: boolean;
}

// What a Partner Offer hands to the campaign editor for "Save & create challenge".
export interface OfferChallenge {
  brand: string;
  // The sponsor's logo as the offer keeps it (a data URL, or "").
  logoUrl: string;
  symbol: string;
  accent: string;
  button: string;
  base: string;
  name: string;
  headline: string;
  accentLine: string;
  description: string;
  target: string;
  reward: string;
  upload: File;
  position: number;
  vertical: number;
}

export interface GraphicsStudioValue {
  // False until the fonts, saved data and the first screen's sample photos have loaded: the studio shows
  // its loading screen.
  ready: boolean;
  lib: LibraryState;
  // How many times the library's state has changed: each change redraws the cards, as in the original.
  libChanges: number;
  patchLib: (patch: Partial<LibraryState>) => void;
  // Opens a tab with every filter cleared, from the top of the page.
  openTab: (tab: StudioTab) => void;
  // The sample photos that have arrived so far (the rest keep downloading after the library opens).
  photos: Partial<SamplePhotos>;
  profiles: KitRecord[];
  saved: SavedDesign[];
  favorites: string[];
  toggleFavorite: (id: string) => void;
  // The active brand kit or school identity, if one is applied.
  getKit: (type: KitKind) => KitRecord | undefined;
  toast: Toast;
  // Shows a message at the bottom of the page for 2.8 s (5.8 s when `long`).
  tell: (text: string, long?: boolean) => void;
  // The campaign editor's message, shown for 3.2 s.
  notify: (text: string) => void;
  sheet: SheetState | null;
  // A new number for every showSheet: the dialog then starts afresh (scrolled to its top, first button focused).
  sheetSerial: number;
  showSheet: (sheet: SheetState) => void;
  dismissSheet: () => void;
  sheetIsOpen: () => boolean;
  // The ?template= the page was opened with, if any (a Brands, Sports or Partner Offers template opens in its editor).
  linkTemplate: string;
  // The template id of a ?template=campaign-<id> link, the first time it is asked for, then "" (the library
  // is made anew after the editor closes; the link opens once).
  takeCampaignLink: () => string;
  // The active school identity's id ("" for the sample teams).
  schoolActive: string;
  setSaved: Dispatch<SetStateAction<SavedDesign[]>>;
  // Saves a brand kit or school identity and makes it the active one.
  saveKitRecord: (record: KitRecord) => Promise<void>;
  // Deletes a kit; if it was the active one, the templates go back to their own branding.
  deleteKitRecord: (id: string) => Promise<void>;
  // "Use sample brands" / "Use sample teams": no active kit of that kind.
  clearActiveKit: (kind: KitKind) => Promise<void>;
  // Opens the offer challenge template with a Partner Offer's sponsor, colours, copy and banner on it.
  openOfferChallenge: (fields: OfferChallenge) => void;
  dialog: StudioDialogState | null;
  showDialog: (dialog: Omit<StudioDialogState, "serial">) => void;
  // Closes the dialog and runs its onClose.
  closeDialog: () => void;
  dialogIsOpen: () => boolean;
  // Where the library was scrolled to when an editor opened; it goes back there afterwards.
  libScroll: { current: number };
  // Shows a problem: inside the open dialog if there is one, else as a message.
  reportError: (err: unknown) => void;
  // True while an export is running: the dialog can't be closed and actions wait.
  busy: { current: boolean };
  // Campaigns: the brand kits as campaigns use them and the active one.
  campaignKits: CampaignKit[];
  activeKit: string;
  campaignKit: CampaignKit | undefined;
  // The Campaigns tab's templates on the backend (null while they load) and what the studio offers for them
  // (kinds, sports, arcade games); `templatesError` when they couldn't be loaded.
  templates: EngagementTemplate[] | null;
  templateOptions: TemplateOptions | null;
  templatesError: string;
  reloadTemplates: () => void;
  // A template as the backend answered it after a change (first in the list), or gone.
  putTemplate: (template: EngagementTemplate) => void;
  dropTemplate: (id: string) => void;
  // Makes a kit the active one ("" for the templates' own branding).
  selectKit: (id: string) => Promise<void>;
  // Saves a kit made in the campaign editor into the shared brand kits.
  storeKit: (kit: CampaignKit) => Promise<void>;
  deleteKit: (id: string) => Promise<void>;
  // The campaign editor: open on a design, or null for the library.
  campaign: OpenCampaign | null;
  openCampaign: (campaign: OpenCampaign) => void;
  closeCampaign: () => void;
}

const GraphicsStudioContext = createContext<GraphicsStudioValue | null>(null);

// A file as a data URL (a kit keeps its logo that way).
const readDataUrl = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(Error("Could not open this file."));
    fr.onload = () => resolve(fr.result as string);
    fr.readAsDataURL(file);
  });

// The sample photos the first screen draws with, so the loading screen waits for those alone: a template's
// own (a link to it opens the editor), else the open tab's. Campaigns and saved designs draw none.
const TAB_PHOTOS: Record<StudioTab, PhotoGroup[]> = { templates: ["brandSheets"], offers: ["brandSheets", "drive"], sports: ["sheets"], campaigns: [], saved: [], favorites: PHOTO_GROUPS };
function firstPhotos(tab: StudioTab, template: string | null): PhotoGroup[] {
  if (template?.startsWith("partner-")) return ["brandSheets", "drive"];
  if (template?.startsWith("brand-")) return ["brandSheets"];
  if (template && Catalog.all.some(([k, p]) => slug(Catalog.categories[k] + "-" + Catalog.packs[p]) === template)) return ["sheets"];
  if (template?.startsWith("campaign-")) return [];
  return TAB_PHOTOS[tab];
}

// Which tab and category a link opens: ?tab=sports, ?tab=challenges, ?category=quests, ?template=brand-3-2.
function libraryFromLink(): LibraryState {
  const g = initialLibrary();
  const q = new URLSearchParams(window.location.search), id = q.get("template");
  const tab = q.get("tab")?.toLowerCase();
  const group = CAMPAIGN_GROUPS.find((key) => key.toLowerCase() === (q.get("category")?.toLowerCase() || tab));
  if (tab === "sports" || tab === "offers" || tab === "saved" || tab === "favorites" || tab === "campaigns") g.tab = tab;
  if (group) {
    g.tab = "campaigns";
    g.cat = group;
  }
  if (id?.startsWith("partner-")) g.tab = "offers";
  if (id?.startsWith("brand-")) g.tab = "templates";
  // A campaign template: "campaign-<template id>".
  if (id?.startsWith("campaign-")) {
    g.tab = "campaigns";
    g.cat = "all";
  }
  return g;
}

export function GraphicsStudioProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lib, setLib] = useState<LibraryState>(initialLibrary);
  const [libChanges, setLibChanges] = useState(0);
  const [photos, setPhotos] = useState<Partial<SamplePhotos>>({});
  const [profiles, setProfiles] = useState<KitRecord[]>([]);
  const [saved, setSaved] = useState<SavedDesign[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [active, setActive] = useState("");
  const [schoolActive, setSchoolActive] = useState("");
  const [templates, setTemplates] = useState<EngagementTemplate[] | null>(null);
  const [templateOptions, setTemplateOptions] = useState<TemplateOptions | null>(null);
  const [templatesError, setTemplatesError] = useState("");
  const [templateLoads, setTemplateLoads] = useState(0);
  const [campaign, setCampaign] = useState<OpenCampaign | null>(null);
  const [toast, setToast] = useState<Toast>({ text: "", visible: false, kind: "visible" });
  const [dialog, setDialog] = useState<StudioDialogState | null>(null);
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [sheetSerial, setSheetSerial] = useState(0);
  const [linkTemplate, setLinkTemplate] = useState("");
  const sheetRef = useRef<SheetState | null>(null);
  const showSheet = useCallback((next: SheetState) => {
    sheetRef.current = next;
    setSheet(next);
    setSheetSerial((n) => n + 1);
  }, []);
  const dismissSheet = useCallback(() => {
    const fn = sheetRef.current?.onClose;
    sheetRef.current = null;
    setSheet(null);
    fn?.();
  }, []);
  const sheetIsOpen = useCallback(() => !!sheetRef.current, []);
  const dialogRef = useRef<StudioDialogState | null>(null);
  const dialogSerial = useRef(0);
  const busy = useRef(false);
  const libScroll = useRef(0);
  const campaignLinkUsed = useRef(false);
  const takeCampaignLink = useCallback(() => {
    if (campaignLinkUsed.current || !linkTemplate.startsWith("campaign-")) return "";
    campaignLinkUsed.current = true;
    return linkTemplate.slice(9);
  }, [linkTemplate]);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const tell = useCallback((text: string, long = false) => {
    clearTimeout(toastTimer.current);
    setToast({ text, visible: true, kind: "visible" });
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), long ? 5800 : 2800);
  }, []);

  const notify = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setToast({ text, visible: true, kind: "show" });
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3200);
  }, []);

  const showDialog = useCallback((next: Omit<StudioDialogState, "serial">) => {
    dialogRef.current = { ...next, serial: ++dialogSerial.current };
    setDialog(dialogRef.current);
  }, []);
  const closeDialog = useCallback(() => {
    const fn = dialogRef.current?.onClose;
    dialogRef.current = null;
    setDialog(null);
    fn?.();
  }, []);
  const dialogIsOpen = useCallback(() => !!dialogRef.current, []);
  const reportError = useCallback(
    (err: unknown) => {
      console.error(err);
      const text = (err as Error)?.message || String(err);
      if (dialogRef.current) {
        dialogRef.current = { ...dialogRef.current, error: text };
        setDialog(dialogRef.current);
      } else notify(text);
    },
    [notify],
  );

  // The original's start(): fonts, saved data and the sample photos, then the library.
  useEffect(() => {
    let gone = false;
    (async () => {
      const fonts = loadArtworkFonts();
      let local = true;
      let stored: { kits: KitRecord[]; designs: SavedDesign[]; prefs: PrefRecord[] } | null = null;
      try {
        await openStore();
        const [kits, designs, prefs] = await Promise.all([storeRequest<KitRecord[]>("kits", "getAll"), storeRequest<SavedDesign[]>("designs", "getAll"), storeRequest<PrefRecord[]>("prefs", "getAll")]);
        stored = { kits, designs, prefs };
      } catch {
        local = false;
      }
      // The mobile campaign view (the original loads mobile.js with the page).
      let mobileFailed = false;
      try {
        await loadMobileRuntime();
      } catch {
        mobileFailed = true;
      }
      // The first screen's photos first, alone, so they get the whole connection.
      const start = libraryFromLink(), template = new URLSearchParams(window.location.search).get("template");
      const first = firstPhotos(start.tab, template);
      const arrived: Partial<SamplePhotos> = {};
      const keep = (group: PhotoGroup, images: HTMLImageElement[]) => Object.assign(arrived, { [group]: group === "drive" ? images[0] : images });
      let assetsFailed = false;
      try {
        (await Promise.all(first.map((g) => loadPhotoGroup(g)))).forEach((images, i) => keep(first[i], images));
        await fonts;
      } catch {
        assetsFailed = true;
      }
      if (gone) return;
      if (stored) {
        const pref = (id: string) => stored.prefs.find((p) => p.id === id)?.value;
        setProfiles(stored.kits);
        setSaved(stored.designs);
        setActive((pref(ACTIVE_KIT) as string) || "");
        setSchoolActive((pref(ACTIVE_SCHOOL) as string) || "");
        setFavorites((pref(FAVORITES) as string[]) || []);
      }
      setPhotos({ ...arrived });
      setLib(start);
      setLinkTemplate(template || "");
      // Then the rest, in the background, one group at a time and at low priority, so what the open screen
      // asks for goes first. Cards that need them are drawn as they arrive. (Brands first: the default tab.)
      (async () => {
        for (const group of (["brandSheets", "drive", "sheets"] as PhotoGroup[]).filter((g) => !first.includes(g))) {
          try {
            const images = await loadPhotoGroup(group, true);
            keep(group, images);
            if (gone) return;
            setPhotos((p) => ({ ...p, [group]: group === "drive" ? images[0] : images }));
          } catch {
            if (!gone && !assetsFailed) tell("Some preview assets could not load. Refresh before exporting.", true);
            assetsFailed = true;
          }
        }
        if (!gone && PHOTO_GROUPS.every((g) => arrived[g])) exposeForParity({ Catalog, Brands, Artwork, Partner, Campaigns, readProject, ...(arrived as SamplePhotos) });
      })();
      // (A link to a campaign template opens it once the templates have loaded: the library does that.)
      setReady(true);
      if (assetsFailed || mobileFailed) tell("Some preview assets could not load. Refresh before exporting.", true);
      if (!local) tell("Storage is off. Use editable downloads to keep your work.", true);
    })();
    return () => {
      gone = true;
    };
  }, [tell]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // The Campaigns tab's templates and the studio's options for them, from the backend. They load beside the
  // rest (the Campaigns tab waits for them, the other tabs don't), and again on reloadTemplates.
  useEffect(() => {
    let gone = false;
    Promise.all([loadTemplates(), loadOptions()])
      .then(([list, options]) => {
        if (gone) return;
        setTemplates(list);
        setTemplateOptions(options);
        setTemplatesError("");
      })
      .catch((e: Error) => {
        if (gone) return;
        setTemplates((list) => list ?? []);
        setTemplatesError(e.message);
      });
    return () => {
      gone = true;
    };
  }, [templateLoads]);
  const reloadTemplates = useCallback(() => {
    setTemplatesError("");
    setTemplateLoads((n) => n + 1);
  }, []);
  const putTemplate = useCallback((t: EngagementTemplate) => setTemplates((list) => [t, ...(list ?? []).filter((x) => x.id !== t.id)]), []);
  const dropTemplate = useCallback((id: string) => setTemplates((list) => (list ?? []).filter((x) => x.id !== id)), []);

  const patchLib = useCallback((patch: Partial<LibraryState>) => {
    setLib((g) => ({ ...g, ...patch }));
    setLibChanges((n) => n + 1);
  }, []);

  const openTab = useCallback((tab: StudioTab) => {
    setLib((g) => ({ ...g, ...clearedFilters(), tab }));
    setLibChanges((n) => n + 1);
    libScroll.current = 0;
    window.scrollTo(0, 0);
  }, []);

  const savePref = useCallback(
    (id: string, value: unknown) => {
      storeRequest("prefs", "put", { id, value }).catch(() => tell("Browser storage is unavailable. Changes last for this session.", true));
    },
    [tell],
  );

  const toggleFavorite = useCallback(
    (id: string) => {
      const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
      setFavorites(next);
      savePref(FAVORITES, next);
    },
    [favorites, savePref],
  );

  const getKit = useCallback((type: KitKind) => profiles.find((x) => x.id === (type === "brand" ? active : schoolActive)), [profiles, active, schoolActive]);

  const campaignKits = useMemo(() => profiles.filter(isBrand).map(Campaigns.toCampaignKit), [profiles]);
  const campaignKit = useMemo(() => campaignKits.find((k) => k.id === active), [campaignKits, active]);

  const selectKit = useCallback(async (id: string) => {
    setActive(id);
    try {
      await storeRequest("prefs", "put", { id: ACTIVE_KIT, value: id });
    } catch {
      tell("Browser storage is unavailable. Changes last for this session.", true);
    }
  }, [tell]);

  const storeKit = useCallback(
    async ({ id, name, data }: CampaignKit) => {
      const previous = profiles.find((p) => p.id === id);
      const logo = data.logo ? await readDataUrl(data.logo) : "";
      const kit: KitRecord = {
        id,
        kind: "brand",
        brand: { school: name, mark: previous?.brand.mark || name[0].toUpperCase(), team: previous?.brand.team || "", primary: data.button, secondary: data.base, accent: data.accent, logo },
        campaign: { ink: data.ink, symbol: data.symbol },
        sponsor: previous?.sponsor || { enabled: false, tag: "Proud partner of", name: "", logo: "" },
      };
      if (storeIsOpen()) await storeRequest("kits", "put", kit);
      setProfiles((list) => [kit, ...list.filter((p) => p.id !== id)]);
    },
    [profiles],
  );

  const deleteKit = useCallback(async (id: string) => {
    if (storeIsOpen()) await storeRequest("kits", "delete", id);
    setProfiles((list) => list.filter((p) => p.id !== id));
  }, []);

  const openCampaign = useCallback((next: OpenCampaign) => {
    libScroll.current = window.scrollY;
    sheetRef.current = null;
    setSheet(null);
    setCampaign(next);
  }, []);

  const saveKitRecord = useCallback(
    async (record: KitRecord) => {
      const ad = isBrand(record);
      try {
        await storeRequest("kits", "put", record);
        await storeRequest("prefs", "put", { id: ad ? ACTIVE_KIT : ACTIVE_SCHOOL, value: record.id }).catch(() => tell("Browser storage is unavailable. Changes last for this session.", true));
      } catch {
        tell("This kit will only be available for this session.", true);
      }
      setProfiles((list) => [record, ...list.filter((z) => z.id !== record.id)]);
      if (ad) setActive(record.id);
      else setSchoolActive(record.id);
    },
    [tell],
  );

  const clearActiveKit = useCallback(
    async (kind: KitKind) => {
      if (kind === "brand") setActive("");
      else setSchoolActive("");
      await storeRequest("prefs", "put", { id: kind === "brand" ? ACTIVE_KIT : ACTIVE_SCHOOL, value: "" }).catch(() => tell("Browser storage is unavailable. Changes last for this session.", true));
    },
    [tell],
  );

  const deleteKitRecord = useCallback(
    async (id: string) => {
      if (storeIsOpen()) await storeRequest("kits", "delete", id);
      setProfiles((list) => list.filter((x) => x.id !== id));
      if (active === id) await clearActiveKit("brand");
      if (schoolActive === id) await clearActiveKit("school");
    },
    [active, schoolActive, clearActiveKit],
  );

  const openOfferChallenge = useCallback(({ logoUrl, ...fields }: OfferChallenge) => {
    setLib((g) => ({ ...g, ...clearedFilters(), tab: "campaigns", cat: "Challenges" }));
    setLibChanges((n) => n + 1);
    libScroll.current = 0;
    sheetRef.current = null;
    setSheet(null);
    setCampaign({ design: { ...Campaigns.copy(Campaigns.byId("offer") as CampaignDesign), ...fields, logo: Campaigns.kitLogo(logoUrl) }, start: "setup", dirty: true });
  }, []);
  // Back to the library, at the place it was left (the cards are made anew, as in the original).
  const closeCampaign = useCallback(() => {
    setCampaign(null);
    setLibChanges((n) => n + 1);
  }, []);

  const value = useMemo<GraphicsStudioValue>(
    () => ({ ready, lib, libChanges, patchLib, openTab, photos, profiles, saved, favorites, toggleFavorite, getKit, toast, tell, notify, sheet, sheetSerial, showSheet, dismissSheet, sheetIsOpen, linkTemplate, takeCampaignLink, schoolActive, setSaved, saveKitRecord, deleteKitRecord, clearActiveKit, openOfferChallenge, dialog, showDialog, closeDialog, dialogIsOpen, libScroll, reportError, busy, campaignKits, activeKit: active, campaignKit, templates, templateOptions, templatesError, reloadTemplates, putTemplate, dropTemplate, selectKit, storeKit, deleteKit, campaign, openCampaign, closeCampaign }),
    [ready, lib, libChanges, patchLib, openTab, photos, profiles, saved, favorites, toggleFavorite, getKit, toast, tell, notify, sheet, sheetSerial, showSheet, dismissSheet, sheetIsOpen, linkTemplate, takeCampaignLink, schoolActive, setSaved, saveKitRecord, deleteKitRecord, clearActiveKit, openOfferChallenge, dialog, showDialog, closeDialog, dialogIsOpen, reportError, campaignKits, active, campaignKit, templates, templateOptions, templatesError, reloadTemplates, putTemplate, dropTemplate, selectKit, storeKit, deleteKit, campaign, openCampaign, closeCampaign],
  );

  return <GraphicsStudioContext.Provider value={value}>{children}</GraphicsStudioContext.Provider>;
}

export function useGraphicsStudio(): GraphicsStudioValue {
  const ctx = useContext(GraphicsStudioContext);
  if (!ctx) throw new Error("useGraphicsStudio must be used inside <GraphicsStudioProvider>");
  return ctx;
}
