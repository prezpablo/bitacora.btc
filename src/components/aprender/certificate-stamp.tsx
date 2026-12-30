import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tCopy } from "@/content/aprender/copy";
import { cuadernoComplete } from "@/domain/aprender-complete";
import { confirmCertificateStamp } from "@/domain/aprender-stamp";
import type { AprenderProgress } from "@/domain/aprender-progress";
import { legalHref } from "@/lib/locale";
import type { AppLang } from "@/lib/locale";

function downloadBytes(bytes: Uint8Array, filename: string, type: string) {
  const blob = new Blob([Uint8Array.from(bytes)], { type });
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(href);
}

export function CertificateStamp({
  lang,
  progress,
  onStamped,
}: {
  lang: AppLang;
  progress: AprenderProgress;
  onStamped: (next: AprenderProgress) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"rate" | "down" | "network" | "">("");
  const [files, setFiles] = useState<{ cert: Uint8Array; ots: Uint8Array } | null>(null);
  const [gotJson, setGotJson] = useState(false);
  const [gotOts, setGotOts] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const bodyId = useId();
  const liveId = useId();
  const [live, setLive] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!cuadernoComplete(progress)) return null;

  return (
    <section className="ap-card space-y-3" id="certificado-aprender" aria-labelledby="certificado-aprender-title">
      <h3 id="certificado-aprender-title" className="font-display text-lg font-bold">
        {tCopy(lang, "otsCertTitle")}
      </h3>
      <p className="ap-measure">{tCopy(lang, "otsCertLead")}</p>
      <p id={liveId} className="sr-only" aria-live="polite">
        {live}
      </p>
      <button
        type="button"
        className="ap-btn ap-btn-primary ap-touch"
        ref={triggerRef}
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        {tCopy(lang, "otsSeal")}
      </button>
      {progress.stampedAt ? <p className="text-sm">{tCopy(lang, "otsStampedOn", { date: progress.stampedAt })}</p> : null}
      {files ? (
        <div className="space-y-3" data-ots-success="">
          <p>{tCopy(lang, "otsNeedBoth")}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="ap-btn ap-touch"
              onClick={() => {
                downloadBytes(files.cert, "bitacora-certificado.json", "application/json");
                setGotJson(true);
              }}
            >
              {tCopy(lang, "otsDownloadJson")}
            </button>
            <button
              type="button"
              className="ap-btn ap-touch"
              onClick={() => {
                downloadBytes(files.ots, "bitacora-certificado.json.ots", "application/octet-stream");
                setGotOts(true);
              }}
            >
              {tCopy(lang, "otsDownloadOts")}
            </button>
          </div>
          {gotJson && gotOts ? null : <p>{tCopy(lang, "otsNeedDownload")}</p>}
          <p>{tCopy(lang, "otsPending")}</p>
          <p>{tCopy(lang, "otsKeepBoth")}</p>
          <p>{tCopy(lang, "otsVerifyLater")}</p>
        </div>
      ) : null}
      {error ? (
        <p className="ap-warn rounded-md p-3" role="status" data-ots-error="">
          {error === "rate" ? tCopy(lang, "otsErrorRate") : error === "down" ? tCopy(lang, "otsErrorDown") : tCopy(lang, "otsErrorNetwork")}
        </p>
      ) : null}
      {open && mounted
        ? createPortal(
            <StampDialog
              lang={lang}
              titleId={titleId}
              bodyId={bodyId}
              busy={busy}
              onClose={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              onConfirm={async () => {
                setBusy(true);
                setError("");
                const result = await confirmCertificateStamp({ progress, lang });
                setBusy(false);
                if (!result.ok) {
                  setError(result.code);
                  setOpen(false);
                  setLive(
                    result.code === "rate"
                      ? tCopy(lang, "otsErrorRate")
                      : result.code === "down"
                        ? tCopy(lang, "otsErrorDown")
                        : tCopy(lang, "otsErrorNetwork"),
                  );
                  triggerRef.current?.focus();
                  return;
                }
                onStamped(result.progress);
                setGotJson(false);
                setGotOts(false);
                setFiles({ cert: result.certBytes, ots: result.otsBytes });
                setOpen(false);
                setLive(tCopy(lang, "otsSuccessLive"));
                triggerRef.current?.focus();
              }}
            />,
            document.body,
          )
        : null}
    </section>
  );
}

function StampDialog({
  lang,
  titleId,
  bodyId,
  busy,
  onClose,
  onConfirm,
}: {
  lang: AppLang;
  titleId: string;
  bodyId: string;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const search = typeof window === "undefined" ? "" : window.location.search;

  useEffect(() => {
    cancelRef.current?.focus();
    const node = dialogRef.current;
    const backdrop = backdropRef.current;
    const marked: HTMLElement[] = [];
    for (const child of Array.from(document.body.children)) {
      if (!(child instanceof HTMLElement) || child === backdrop) continue;
      if (!child.hasAttribute("inert")) {
        child.setAttribute("inert", "");
        marked.push(child);
      }
    }
    const focusables = () => {
      if (!node) return [] as HTMLElement[];
      return [...node.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])")].filter(
        (el) => !el.hasAttribute("disabled"),
      );
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key !== "Tab" || !node) return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !node.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !node.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      for (const el of marked) el.removeAttribute("inert");
    };
  }, []);

  return (
    <div ref={backdropRef} className="ap-dialog-backdrop aprender-root aprender-album-frame" onClick={() => onCloseRef.current()}>
      <div
        ref={dialogRef}
        className="ap-dialog aprender-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ap-dialog-header">
          <h4 id={titleId} className="font-display text-lg font-bold">
            {tCopy(lang, "otsDialogTitle")}
          </h4>
        </div>
        <div className="ap-dialog-body space-y-3">
          <p id={bodyId}>{tCopy(lang, "otsDialogBody")}</p>
          <p>
            <a className="ap-deep-link" href={legalHref("terceros", search)}>
              {tCopy(lang, "otsLegalLink")}
            </a>
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ap-btn ap-btn-primary ap-touch" disabled={busy} onClick={() => void onConfirm()}>
              {tCopy(lang, "otsSeal")}
            </button>
            <button type="button" className="ap-btn ap-touch" ref={cancelRef} onClick={() => onCloseRef.current()}>
              {tCopy(lang, "otsNotNow")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
