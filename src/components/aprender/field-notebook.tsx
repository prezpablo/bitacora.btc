import { useEffect, useRef, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { labFor } from "@/content/aprender/laboratorio-load";
import { TECH_DOCS_INDEX, isHttpsUrl } from "@/content/aprender/deep-dive";
import { unitsFor } from "@/content/aprender/load";
import { formatDay, sceneTitle } from "@/content/aprender/scene-nav";
import {
  dueFindings,
  exportProgressJson,
  hasExistingProgress,
  importProgressJson,
  type AprenderProgress,
} from "@/domain/aprender-progress";
import { wipeUserData } from "@/lib/storage-consent";
import type { AppLang } from "@/lib/locale";
import { SealImg } from "./seals";

export function FieldNotebook({
  lang,
  progress,
  onImport,
  onWipe,
  onOpenScene,
  onOpenMyths,
  onOpenQuantum,
  onOpenLightning,
  onOpenWallet,
  onOpenAlbum,
  onOpenLab,
  onReview,
}: {
  lang: AppLang;
  progress: AprenderProgress;
  onImport: (next: AprenderProgress) => void;
  onWipe: () => void;
  onOpenScene: (id: string) => void;
  onOpenMyths: () => void;
  onOpenQuantum: () => void;
  onOpenLightning: () => void;
  onOpenWallet: () => void;
  onOpenAlbum: () => void;
  onOpenLab: () => void;
  onReview: (sceneId: string) => void;
}) {
  const pack = unitsFor(lang);
  const fileRef = useRef<HTMLInputElement>(null);
  const [exportNote, setExportNote] = useState(false);
  const [importError, setImportError] = useState("");
  const [pending, setPending] = useState<AprenderProgress | null>(null);
  const [wipeAsk, setWipeAsk] = useState(false);
  const due = dueFindings(progress);
  const importTitleRef = useRef<HTMLParagraphElement>(null);
  const wipeTitleRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (pending) importTitleRef.current?.focus();
  }, [pending]);
  useEffect(() => {
    if (wipeAsk) wipeTitleRef.current?.focus();
  }, [wipeAsk]);

  const exportNow = () => {
    const blob = new Blob([exportProgressJson(progress)], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = "bitacora-aprender-v1.json";
    a.click();
    URL.revokeObjectURL(href);
    setExportNote(true);
  };

  const onFile = async (file: File | undefined) => {
    setImportError("");
    setPending(null);
    if (!file) {
      setImportError(importProgressJson("", lang).ok ? "" : (importProgressJson("", lang) as { message: string }).message);
      return;
    }
    if (file.size > 512 * 1024) {
      const fail = importProgressJson("{}", lang, file.size);
      setImportError(fail.ok ? "" : fail.message);
      return;
    }
    let text = "";
    try {
      text = await file.text();
    } catch {
      const fail = importProgressJson("{", lang);
      setImportError(fail.ok ? "" : fail.message);
      return;
    }
    const result = importProgressJson(text, lang, file.size);
    if (!result.ok) {
      setImportError(result.message);
      return;
    }
    if (hasExistingProgress(progress)) {
      setPending(result.progress);
      return;
    }
    onImport(result.progress);
  };

  return (
    <section className="ap-card space-y-4" id="cuaderno-estado" aria-labelledby="cuaderno-estado-title">
      <h3 id="cuaderno-estado-title" className="font-display text-lg font-bold">
        {tCopy(lang, "notebook")}
      </h3>
      <ol className="space-y-2">
        <li>
          <strong>{pack.u0.title}</strong>
          {progress.u0.done ? ` · ${tCopy(lang, "unitComplete")}` : ""}
        </li>
        {pack.units.map((unit) => (
          <li key={unit.id}>
            <strong>{unit.title}</strong>
            <ul className="mt-1 space-y-1 pl-4">
              {unit.scenes.map((scene) => {
                const sealed = progress.findings.some((f) => f.sceneId === scene.id);
                return (
                  <li key={scene.id}>
                    <button type="button" className="ap-btn" onClick={() => onOpenScene(scene.id)}>
                      {sealed ? <SealImg name="sello-hallazgo" alt="" size={22} /> : null} {scene.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
      <div>
        <h4 className="font-bold">{tCopy(lang, "findings")}</h4>
        {progress.findings.length === 0 ? (
          <p className="ap-muted">{tCopy(lang, "findingsEmpty")}</p>
        ) : (
          <ul className="space-y-1">
            {progress.findings.map((f) => (
              <li key={f.sceneId} className="flex items-center gap-2">
                <SealImg name="sello-hallazgo" alt="" size={22} />
                {sceneTitle(lang, f.sceneId)}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h4 className="font-bold">{tCopy(lang, "constancy")}</h4>
        <p className="ap-measure">{tCopy(lang, "constancyLead")}</p>
        <p>
          {tCopy(lang, "constancyDays", { n: progress.constancyDays.length })}
          {progress.constancyDays.length
            ? ` · ${progress.constancyDays.map((day) => formatDay(day, lang)).join(", ")}`
            : ""}
        </p>
      </div>
      <div>
        <h4 className="font-bold">{tCopy(lang, "reviews")}</h4>
        {due.length === 0 ? (
          <p className="ap-muted">{tCopy(lang, "reviewsEmpty")}</p>
        ) : (
          <ul className="space-y-1">
            {due.map((f) => (
              <li key={f.sceneId}>
                <button type="button" className="ap-btn" onClick={() => onReview(f.sceneId)}>
                  {tCopy(lang, "reviewNow")}: {sceneTitle(lang, f.sceneId)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ap-btn" onClick={onOpenLab}>
          {labFor(lang).path.notebookEntry}
        </button>
        <button type="button" className="ap-btn" onClick={onOpenMyths}>
          {tCopy(lang, "mythsEntry")}
        </button>
        <button type="button" className="ap-btn" onClick={onOpenQuantum}>
          {tCopy(lang, "quantumEntry")}
        </button>
        <button type="button" className="ap-btn" onClick={onOpenLightning}>
          {tCopy(lang, "lightningEntry")}
        </button>
        <button type="button" className="ap-btn" onClick={onOpenWallet}>
          {tCopy(lang, "walletEntry")}
        </button>
        <button type="button" className="ap-btn" onClick={onOpenAlbum}>
          {tCopy(lang, "albumEntry")}
        </button>
      </div>
      {isHttpsUrl(TECH_DOCS_INDEX) ? (
        <p>
          <a
            className="ap-deep-link"
            href={TECH_DOCS_INDEX}
            target="_blank"
            rel="noopener noreferrer"
          >
            {tCopy(lang, "techDocsLink")}
            <span className="sr-only"> {tCopy(lang, "opensNewTab")}</span>
          </a>
          <span className="ap-muted mt-1 block text-sm">{tCopy(lang, "techDocsNote")}</span>
        </p>
      ) : null}
      <p className="ap-measure text-sm">{tCopy(lang, "exportNotice")}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ap-btn" onClick={exportNow}>
          {tCopy(lang, "exportJson")}
        </button>
        <button type="button" className="ap-btn" onClick={() => fileRef.current?.click()}>
          {tCopy(lang, "importJson")}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        <button type="button" className="ap-btn" onClick={() => setWipeAsk(true)}>
          {tCopy(lang, "wipeProgress")}
        </button>
      </div>
      {exportNote ? (
        <p className="ap-ok rounded-md p-3" aria-live="polite">
          {tCopy(lang, "exportStay")}
        </p>
      ) : null}
      {importError ? (
        <p className="ap-risk rounded-md p-3" role="alert">
          {importError}
        </p>
      ) : null}
      {pending ? (
        <div className="ap-warn space-y-2 rounded-md p-3" role="alertdialog" aria-labelledby="import-confirm-title">
          <p id="import-confirm-title" ref={importTitleRef} tabIndex={-1}>
            {tCopy(lang, "importConfirm")}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="ap-btn ap-btn-primary"
              onClick={() => {
                onImport(pending);
                setPending(null);
              }}
            >
              {tCopy(lang, "importConfirmYes")}
            </button>
            <button type="button" className="ap-btn" onClick={() => setPending(null)}>
              {tCopy(lang, "importConfirmNo")}
            </button>
          </div>
        </div>
      ) : null}
      {wipeAsk ? (
        <div className="ap-warn space-y-2 rounded-md p-3" role="alertdialog" aria-labelledby="wipe-confirm-title">
          <p id="wipe-confirm-title" ref={wipeTitleRef} tabIndex={-1}>
            {tCopy(lang, "wipeConfirm")}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="ap-btn ap-btn-primary"
              onClick={() => {
                wipeUserData();
                onWipe();
                setWipeAsk(false);
              }}
            >
              {tCopy(lang, "wipeYes")}
            </button>
            <button type="button" className="ap-btn" onClick={() => setWipeAsk(false)}>
              {tCopy(lang, "wipeNo")}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
