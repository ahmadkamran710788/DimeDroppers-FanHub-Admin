"use client";

import { useBrandEditor } from "@/components/super-admin/graphics-studio/brand-editor/provider";
import { Choice, ConfirmBody, ExportUnavailableBody, ProgressBody } from "@/components/super-admin/graphics-studio/campaign-editor/dialogs";
import NewTemplateBody from "@/components/super-admin/graphics-studio/library/new-template";
import { useGraphicsStudio, type OpenCampaign } from "@/context/graphics-studio";
import { blobImage, getPhoto, readyFonts } from "@/utils/graphics-studio/campaigns";
import { allReadme, componentFiles, download, indexHTML, indexLink, packageDesign, readProject, readVideo } from "@/utils/graphics-studio/campaign-export";
import { zip } from "@/utils/graphics-studio/pack";
import { pickFile } from "@/utils/graphics-studio/pick-file";
import { createDraft, deleteTemplate, duplicateTemplate, openFiles, publishTemplate, retireTemplate, studioIdOf } from "@/utils/graphics-studio/templates";
import type { EngagementTemplate } from "@/utils/types/engagement-templates";

// What Publish says it will do: a draft goes to sponsors, a published template's saved changes replace what
// sponsors see, a retired one is offered again.
export function publishLabel(t: EngagementTemplate) {
  if (t.status === "RETIRED") return "Publish again";
  if (t.status === "PUBLISHED") return t.hasUnpublishedChanges ? "Publish changes" : "";
  return "Publish to sponsors";
}

// What the library does with campaign templates without opening the editor: a card's options menu (edit,
// publish, retire, duplicate, delete, favourite, preview, export), "New template", "Export all" and "Open
// project". The templates live on the backend; the menu is the developer's, with the template actions added.
export function useCampaignLibrary() {
  const studio = useGraphicsStudio();
  const { templates, templateOptions, favorites, toggleFavorite, showDialog, closeDialog, openCampaign, notify, tell, reportError, putTemplate, dropTemplate, busy: busyRef } = studio;
  const brand = useBrandEditor();

  const find = (id: string) => (templates ?? []).find((t) => t.id === id);

  // Opens a template in the editor, with its logo and background fetched as files first.
  async function open(t: EngagementTemplate, start?: OpenCampaign["start"]) {
    showDialog({ title: "Opening template", body: <ProgressBody />, hideClose: true });
    const el = document.getElementById("progress");
    if (el) el.textContent = "Loading " + t.name + "…";
    try {
      const { design, files } = await openFiles(t);
      closeDialog();
      openCampaign({ design, template: t, files, start });
    } catch (e) {
      closeDialog();
      reportError(e);
    }
  }

  // One button of the options menu or of a dialog it leads to, by name ("publish:<template id>").
  async function act(name: string): Promise<void> {
    const [a, b] = name.split(":");
    if (busyRef.current) return;
    const t = find(b);
    switch (a) {
      case "favMenu":
        closeDialog();
        return toggleFavorite("campaign-" + b);
      case "edit":
      case "quick":
      case "quickExport":
        if (!t) return closeDialog();
        return open(t, a === "quick" ? "preview" : a === "quickExport" ? "export" : undefined);
      case "duplicate": {
        closeDialog();
        const copy = await duplicateTemplate(b);
        putTemplate(copy);
        return notify("Saved a copy · " + copy.name);
      }
      case "publish":
        if (!t) return closeDialog();
        if (!t.publishable) throw Error(t.publishProblem || "This template can't be published yet.");
        return showDialog({
          title: publishLabel(t) + "?",
          body: <ConfirmBody ed={{ run }} text={t.status === "PUBLISHED" ? "Sponsors who use " + t.name + " from now on get the saved changes. Where it is already live, it keeps the version it started with." : "Sponsors will see " + t.name + " in their gallery, add their logo and colours, and run it at the schools they sponsor."} action={"publishYes:" + b} button={publishLabel(t)} tone="primary" />,
        });
      case "publishYes": {
        closeDialog();
        const published = await publishTemplate(b);
        putTemplate(published);
        return notify("Published · sponsors can use " + published.name);
      }
      case "retire":
        return showDialog({
          title: "Retire template?",
          body: <ConfirmBody ed={{ run }} text={(t?.name || "This template") + " stops showing in the sponsors' gallery. Where it is already live, it keeps running."} action={"retireYes:" + b} button="Retire" />,
        });
      case "retireYes": {
        closeDialog();
        const retired = await retireTemplate(b);
        putTemplate(retired);
        return notify("Retired · " + retired.name);
      }
      case "delete":
        return showDialog({ title: "Delete template?", body: <ConfirmBody ed={{ run }} text={"This deletes the draft " + (t?.name || "") + "."} action={"deleteYes:" + b} button="Delete" /> });
      case "deleteYes":
        closeDialog();
        await deleteTemplate(b);
        dropTemplate(b);
        return notify("Template deleted");
      case "close":
        return closeDialog();
    }
  }
  const run = (name: string) => {
    act(name).catch(reportError);
  };

  // The menu behind a card's "more" button; `key` is a template's id.
  function options(key: string) {
    const t = find(key);
    if (!t) return;
    const publish = publishLabel(t);
    showDialog({
      title: t.name,
      body: (
        <>
          <Choice icon="edit" title="Edit template" desc={t.status === "DRAFT" ? "Draft" : t.status === "RETIRED" ? "Retired" : "Published" + (t.hasUnpublishedChanges ? " · changes not published yet" : "")} onClick={() => run("edit:" + key)} />
          {publish && <Choice icon="check" title={publish} desc={t.publishable ? "Sponsors see it in their gallery" : t.publishProblem || undefined} onClick={() => run("publish:" + key)} />}
          {t.status === "PUBLISHED" && <Choice icon="close" title="Retire template" desc="Hide it from sponsors; live ones keep running" onClick={() => run("retire:" + key)} />}
          <Choice icon="copy" title="Duplicate template" desc="A new draft" onClick={() => run("duplicate:" + key)} />
          {t.status === "DRAFT" && t.publishedVersion === null && <Choice icon="trash" title="Delete draft" onClick={() => run("delete:" + key)} />}
          <Choice icon="heart" title={favorites.includes("campaign-" + key) ? "Remove from favorites" : "Add to favorites"} onClick={() => run("favMenu:" + key)} />
          <Choice icon="eye" title="Preview on mobile" onClick={() => run("quick:" + key)} />
          <Choice icon="download" title="Export design" onClick={() => run("quickExport:" + key)} />
        </>
      ),
    });
  }

  // "New template": pick a kind, then a sport; the studio's own template of that kind becomes a draft on the
  // backend and opens in the editor.
  function newTemplate() {
    if (!templateOptions) return tell("Templates are still loading. Try again in a moment.");
    const create = async (studioId: string, sport: string) => {
      showDialog({ title: "Creating template", body: <ProgressBody />, hideClose: true });
      try {
        const { template, files } = await createDraft(studioId, sport);
        putTemplate(template);
        closeDialog();
        const { design } = await openFiles(template);
        openCampaign({ design, template, files });
        notify("Draft saved · " + template.name);
      } catch (e) {
        closeDialog();
        reportError(e);
      }
    };
    showDialog({ title: "New template", body: <NewTemplateBody options={templateOptions} onCreate={(id, sport) => void create(id, sport)} /> });
  }

  // "Export all": one ZIP for developers with every template as saved (its files included), the mobile
  // component and fonts at its root, and an index page.
  async function exportAll() {
    if (busyRef.current || !templates?.length) return;
    busyRef.current = true;
    showDialog({ title: "Preparing template library", body: <ProgressBody />, hideClose: true });
    const progress = (text: string) => {
      const el = document.getElementById("progress");
      if (el) el.textContent = text;
    };
    const urls: string[] = [];
    try {
      const files = await componentFiles();
      let links = "";
      const used = new Set<string>();
      for (const [i, t] of templates.entries()) {
        progress("Packaging " + (i + 1) + " of " + templates.length + " templates");
        const { design: d } = await openFiles(t);
        await readyFonts();
        const media = d.upload ? (d.upload.type.startsWith("video/") ? await readVideo(d.upload, urls) : await blobImage(d.upload)) : await getPhoto(d.asset);
        const pack = await packageDesign(d, media, d.logo ? await blobImage(d.logo) : null, true);
        // A folder per template, named by its kind (trivia, trivia-2, …).
        let folder = studioIdOf(t.kind);
        for (let n = 2; used.has(folder); n++) folder = studioIdOf(t.kind) + "-" + n;
        used.add(folder);
        for (const [key, val] of Object.entries(pack)) files[folder + "/" + key] = val;
        links += indexLink(folder, d);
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
      urls.forEach((u) => URL.revokeObjectURL(u));
      busyRef.current = false;
    }
  }

  // "Open project": a single campaign's ZIP opens in the campaign editor as a new template (saved as a draft
  // when Save is pressed), and an editable Dime JSON project in the Brands, Sports and Partner Offers editor.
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

  return { open, options, newTemplate, exportAll, openProject };
}
