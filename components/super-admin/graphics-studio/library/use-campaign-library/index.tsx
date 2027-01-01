"use client";

import { useBrandEditor } from "@/components/super-admin/graphics-studio/brand-editor/provider";
import { Choice, ConfirmBody, ExportUnavailableBody, ProgressBody } from "@/components/super-admin/graphics-studio/campaign-editor/dialogs";
import { useGraphicsStudio } from "@/context/graphics-studio";
import { blobImage, campaignRecord, catalog, copy, getPhoto, label, make, readyFonts, uid, type SavedCampaign } from "@/utils/graphics-studio/campaigns";
import { allReadme, componentFiles, download, indexHTML, indexLink, packageDesign, readProject } from "@/utils/graphics-studio/campaign-export";
import { zip } from "@/utils/graphics-studio/pack";
import { pickFile } from "@/utils/graphics-studio/pick-file";

// What the library does with campaigns without opening the editor: a card's options menu (edit, duplicate,
// delete, favourite, preview, export), "Export all 14" and "Open project". A port of the library-facing part
// of the developer's campaigns.js (options, act, output("all"), importProject).
export function useCampaignLibrary() {
  const studio = useGraphicsStudio();
  const { campaignKit, savedCampaigns, setSavedCampaigns, favorites, toggleFavorite, showDialog, closeDialog, openCampaign, patchLib, notify, tell, reportError, busy: busyRef } = studio;
  const brand = useBrandEditor();

  const design = (key: string) => savedCampaigns.find((v) => v.id === key);

  // One button of the options menu or of a dialog it leads to, by the original's action name.
  async function act(name: string): Promise<void> {
    const [a, b] = name.split(":");
    if (busyRef.current) return;
    switch (a) {
      case "favMenu":
        closeDialog();
        return toggleFavorite("campaign-" + b);
      case "edit":
      case "quick":
      case "quickExport": {
        const s = design(b);
        closeDialog();
        return openCampaign({ design: s ? s.d : make(b, campaignKit), savedId: s?.id, start: a === "quick" ? "preview" : a === "quickExport" ? "export" : undefined });
      }
      case "duplicate": {
        const s = copy(design(b) as SavedCampaign);
        s.id = uid();
        s.d.name = (s.d.name + " copy").slice(0, 65);
        s.updated = Date.now();
        await campaignRecord("put", s);
        setSavedCampaigns((list) => [s, ...list]);
        closeDialog();
        patchLib({});
        return notify("Saved a copy");
      }
      case "delete":
        return showDialog({ title: "Delete design?", body: <ConfirmBody ed={{ run }} text={"This removes " + (design(b) as SavedCampaign).d.name + " from this browser."} action={"deleteYes:" + b} button="Delete" /> });
      case "deleteYes":
        await campaignRecord("delete", b);
        setSavedCampaigns((list) => list.filter((i) => i.id !== b));
        closeDialog();
        return patchLib({});
      case "close":
        return closeDialog();
    }
  }
  const run = (name: string) => {
    act(name).catch(reportError);
  };

  // The menu behind a card's "more" button; `key` is a template's id or a saved campaign's.
  function options(key: string) {
    const s = design(key), d = s ? s.d : make(key, campaignKit);
    showDialog({
      title: d.name,
      body: (
        <>
          <Choice icon="edit" title="Edit design" desc={label(d)} onClick={() => run("edit:" + key)} />
          {s ? (
            <>
              <Choice icon="copy" title="Duplicate design" onClick={() => run("duplicate:" + key)} />
              <Choice icon="trash" title="Delete saved design" onClick={() => run("delete:" + key)} />
            </>
          ) : (
            <Choice icon="heart" title={favorites.includes("campaign-" + key) ? "Remove from favorites" : "Add to favorites"} onClick={() => run("favMenu:" + key)} />
          )}
          <Choice icon="eye" title="Preview on mobile" onClick={() => run("quick:" + key)} />
          <Choice icon="download" title="Export design" onClick={() => run("quickExport:" + key)} />
        </>
      ),
    });
  }

  // "Export all 14": one ZIP for developers with every template (with the active brand kit on it), the mobile
  // component and fonts at its root, and an index page.
  async function exportAll() {
    if (busyRef.current) return;
    busyRef.current = true;
    showDialog({ title: "Preparing template library", body: <ProgressBody />, hideClose: true });
    const progress = (t: string) => {
      const el = document.getElementById("progress");
      if (el) el.textContent = t;
    };
    try {
      const files = await componentFiles();
      let links = "";
      for (const [i, item] of catalog.entries()) {
        progress("Packaging " + (i + 1) + " of " + catalog.length + " templates");
        const d = make(item.id, campaignKit);
        await readyFonts();
        const pack = await packageDesign(d, await getPhoto(d.asset), d.logo ? await blobImage(d.logo) : null, true);
        for (const [key, val] of Object.entries(pack)) files[item.id + "/" + key] = val;
        links += indexLink(item.id, d);
      }
      files["index.html"] = indexHTML(links);
      files["README.txt"] = allReadme;
      const name = "dime-fan-hub-templates.zip";
      download(await zip(files), name);
      closeDialog();
      notify("Export ready · " + name);
    } catch (e) {
      closeDialog();
      showDialog({ title: "Export unavailable", body: <ExportUnavailableBody ed={{ run }} text={(e as Error).message} /> });
    } finally {
      busyRef.current = false;
    }
  }

  // "Open project": a single campaign's ZIP opens in the campaign editor, and an editable Dime JSON project in
  // the Brands, Sports and Partner Offers editor; both are marked as changed until saved.
  function openProject() {
    pickFile(".json,application/json,.zip,application/zip", (file) => {
      (async () => {
        if (file.name.toLowerCase().endsWith(".zip") || file.type === "application/zip") {
          const d = await readProject(file);
          // (From the other editor's Help, the original leaves that editor for the library first.)
          if (brand.inEditor) brand.gallery();
          openCampaign({ design: d, dirty: true });
          return notify("Project imported");
        }
        await brand.openProjectFile(file);
      })().catch((e: Error) => tell(e.message, true));
    });
  }

  return { options, exportAll, openProject };
}
