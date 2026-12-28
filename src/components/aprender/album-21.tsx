import { useEffect, useId, useRef, useState } from "react";
import { tCopy } from "@/content/aprender/copy";
import { albumPack, PHASE2_SLOTS, type AlbumCard } from "@/content/aprender/load";
import {
  albumFilename,
  fitCanvasSize,
  hash16Of,
  isoWithMsAndTz,
  nicknameIssue,
  randomNonce,
  sha256Hex,
} from "@/domain/album21";
import type { AlbumDownload, AprenderProgress } from "@/domain/aprender-progress";
import { milestoneReached } from "@/domain/aprender-milestones";
import type { AppLang } from "@/lib/locale";
import { SealImg } from "./seals";

type CardState = "locked" | "ready" | "sealed";

function stateOf(progress: AprenderProgress, card: AlbumCard): CardState {
  if (progress.album21.sealed.includes(card.id)) return "sealed";
  if (milestoneReached(progress, card)) return "ready";
  return "locked";
}

async function blobFromUrl(url: string): Promise<Blob> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("fetch");
  return res.blob();
}

function downloadBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(href);
}

export function Album21({
  lang,
  progress,
  onSeal,
  onDownload,
  onNick,
}: {
  lang: AppLang;
  progress: AprenderProgress;
  onSeal: (cardId: string) => void;
  onDownload: (row: AlbumDownload) => void;
  onNick: (nick: string) => void;
}) {
  const pack = albumPack();
  const [openId, setOpenId] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const liveId = useId();
  const [live, setLive] = useState("");
  const openCard = pack.cards.find((c) => c.id === openId) ?? null;

  return (
    <section className="aprender-album-frame space-y-4" id="album-21" aria-labelledby="album-21-title">
      <h3 id="album-21-title" className="font-display text-lg font-bold">
        {tCopy(lang, "albumTitle")}
      </h3>
      <p>{tCopy(lang, "albumLead")}</p>
      <p id={liveId} className="sr-only" aria-live="polite">
        {live}
      </p>
      <div className="ap-album-grid">
        {pack.cards.map((card) => {
          const state = stateOf(progress, card);
          const copy = card.copy[lang];
          const label = `${tCopy(lang, "cardN", { n: card.order })}, ${
            state === "sealed" ? tCopy(lang, "cardSealed") : state === "ready" ? tCopy(lang, "cardReady") : tCopy(lang, "cardLocked")
          }: ${copy.title}. ${tCopy(lang, "openDetail")}`;
          return (
            <button
              key={card.id}
              type="button"
              className="ap-slot ap-touch"
              data-state={state}
              aria-disabled={state === "locked"}
              aria-label={label}
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setOpenId(card.id);
              }}
            >
              {state === "sealed" ? (
                <img src={card.image} alt="" className="aspect-[9/16] w-full rounded object-cover" />
              ) : (
                <span className="flex aspect-[9/16] items-center justify-center rounded bg-[#efece7] text-[#5c6370]">
                  {state === "locked" ? "🔒" : "●"}
                </span>
              )}
              <span className="font-bold">
                {String(card.order).padStart(2, "0")} ·{" "}
                {state === "sealed" ? tCopy(lang, "cardSealed") : state === "ready" ? tCopy(lang, "cardReady") : tCopy(lang, "cardLocked")}
              </span>
              {state === "sealed" ? <SealImg name="sello-carta-21" alt="" size={28} /> : null}
              {state === "locked" ? <span className="text-xs">{card.milestone.label[lang]}</span> : null}
            </button>
          );
        })}
        {PHASE2_SLOTS.map((slot) => (
          <button
            key={slot.order}
            type="button"
            className="ap-slot ap-touch"
            data-state="locked"
            aria-disabled="true"
            aria-label={`${tCopy(lang, "cardN", { n: slot.order })}, ${tCopy(lang, "cardLocked")}: ${tCopy(lang, "phase2")}`}
          >
            <span className="flex aspect-[9/16] items-center justify-center rounded border border-dashed border-[#7a756e] bg-[#efece7] text-[#5c6370]">
              🔒
            </span>
            <span>
              {String(slot.order).padStart(2, "0")} · {tCopy(lang, "phase2")}
            </span>
          </button>
        ))}
      </div>
      {openCard ? (
        <AlbumDialog
          lang={lang}
          card={openCard}
          progress={progress}
          titleId={titleId}
          onClose={() => {
            setOpenId(null);
            triggerRef.current?.focus();
          }}
          onSeal={() => {
            onSeal(openCard.id);
            setLive(tCopy(lang, "sealedLive", { n: openCard.order }));
          }}
          onDownload={onDownload}
          onNick={onNick}
          onLive={setLive}
        />
      ) : null}
    </section>
  );
}

function AlbumDialog({
  lang,
  card,
  progress,
  titleId,
  onClose,
  onSeal,
  onDownload,
  onNick,
  onLive,
}: {
  lang: AppLang;
  card: AlbumCard;
  progress: AprenderProgress;
  titleId: string;
  onClose: () => void;
  onSeal: () => void;
  onDownload: (row: AlbumDownload) => void;
  onNick: (nick: string) => void;
  onLive: (msg: string) => void;
}) {
  const copy = card.copy[lang];
  const state = stateOf(progress, card);
  const [answer, setAnswer] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [nick, setNick] = useState(progress.album21.finale.nick);
  const [privacyAck, setPrivacyAck] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ filename: string; hash: string; generatedAt: string; nonce: string; nickname: string } | null>(
    null,
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nickIssue = nick.trim() ? nicknameIssue(nick) : null;

  useEffect(() => {
    headingRef.current?.focus();
    const node = dialogRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !node) return;
      const focusable = [...node.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter(
        (el) => !el.hasAttribute("disabled"),
      );
      if (!focusable.length) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [onClose, preview]);

  const seal = () => {
    if (answer === null) return;
    if (answer === copy.question.correct) {
      setFeedback(copy.question.feedback.ok);
      onSeal();
    } else {
      setFeedback(copy.question.feedback.retry);
    }
  };

  const downloadJpg = async () => {
    try {
      const blob = await blobFromUrl(card.image);
      const hash = await sha256Hex(await blob.arrayBuffer());
      const filename = albumFilename(card.order, hash16Of(hash), "jpg");
      downloadBlob(blob, filename);
      onDownload({
        cardId: card.id,
        filename,
        hash,
        generatedAt: isoWithMsAndTz(),
        nonce: null,
        nickname: null,
        kind: "jpg",
      });
      onLive(tCopy(lang, "downloadReady"));
    } catch {
      onLive(tCopy(lang, "downloadError"));
    }
  };

  const generatePng = async () => {
    if (nickIssue) return;
    setPrivacyAck(true);
    try {
      await document.fonts.ready;
      const img = new Image();
      img.src = card.image;
      await img.decode();
      const fitted = fitCanvasSize(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = fitted.w;
      canvas.height = fitted.h + 120;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("ctx");
      ctx.fillStyle = "#0b0b0b";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, fitted.w, fitted.h);
      ctx.fillStyle = "#f6f4ef";
      ctx.font = "16px Ubuntu, sans-serif";
      const generatedAt = isoWithMsAndTz();
      const nonce = randomNonce();
      const nickname = nick.trim();
      ctx.fillText(copy.phrase, 16, fitted.h + 28, fitted.w - 32);
      ctx.font = "14px Ubuntu Mono, monospace";
      ctx.fillText(`${nickname || "—"} · ${generatedAt} · ${nonce}`, 16, fitted.h + 56, fitted.w - 32);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png"))), "image/png");
      });
      const hash = await sha256Hex(await blob.arrayBuffer());
      const filename = albumFilename(card.order, hash16Of(hash), "png");
      if (preview) URL.revokeObjectURL(preview);
      setPreview(URL.createObjectURL(blob));
      setMeta({ filename, hash, generatedAt, nonce, nickname });
      onNick(nickname);
      onDownload({
        cardId: card.id,
        filename,
        hash,
        generatedAt,
        nonce,
        nickname: nickname || null,
        kind: "png",
      });
    } catch {
      onLive(tCopy(lang, "downloadError"));
    }
  };

  const downloadPng = () => {
    if (!preview || !meta) return;
    const a = document.createElement("a");
    a.href = preview;
    a.download = meta.filename;
    a.click();
    onLive(tCopy(lang, "downloadReady"));
  };

  const sharePng = async () => {
    if (!preview || !meta) return;
    try {
      const blob = await (await fetch(preview)).blob();
      const file = new File([blob], meta.filename, { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: copy.title });
      } else {
        downloadPng();
      }
    } catch {
      onLive(tCopy(lang, "downloadError"));
    }
  };

  return (
    <div className="ap-dialog-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="ap-dialog space-y-3"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <h4 id={titleId} ref={headingRef} tabIndex={-1} className="font-display text-lg font-bold outline-none">
            {tCopy(lang, "cardN", { n: card.order })} · {copy.title}
          </h4>
          <button type="button" className="ap-btn ap-touch" onClick={onClose} aria-label={tCopy(lang, "close")}>
            ×
          </button>
        </div>
        {state !== "locked" ? (
          <img src={card.image} alt={card.alt[lang]} className="mx-auto max-h-80 w-auto rounded" />
        ) : (
          <p>
            {tCopy(lang, "cardLocked")}: {card.milestone.label[lang]}
          </p>
        )}
        <p>
          <strong>{tCopy(lang, "phraseTitle")}:</strong> {copy.phrase}
        </p>
        <div>
          <p className="font-medium">{tCopy(lang, "whyTitle")}</p>
          {copy.why.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {state === "ready" || state === "sealed" ? (
          <fieldset className="space-y-2">
            <legend>{copy.question.prompt}</legend>
            {copy.question.options.map((opt, idx) => (
              <label key={opt} className="ap-touch flex items-start gap-2">
                <input type="radio" name={`seal-${card.id}`} checked={answer === idx} onChange={() => setAnswer(idx)} />
                <span>{opt}</span>
              </label>
            ))}
            {state === "ready" ? (
              <button type="button" className="ap-btn ap-btn-primary" onClick={seal}>
                {tCopy(lang, "sealCard")}
              </button>
            ) : null}
            {feedback ? (
              <p aria-live="polite" className="rounded-md bg-[#1d1d1b] p-2">
                {feedback}
              </p>
            ) : null}
          </fieldset>
        ) : null}
        {state === "sealed" ? (
          <div className="space-y-3">
            <button type="button" className="ap-btn" onClick={() => void downloadJpg()}>
              {tCopy(lang, "downloadJpg")}
            </button>
            <label className="block">
              {tCopy(lang, "nickLabel")}
              <input
                className="ap-touch mt-1 w-full rounded-md border border-[#7a756e] bg-[#0b0b0b] px-3 text-[#f6f4ef]"
                value={nick}
                maxLength={24}
                onChange={(e) => setNick(e.target.value)}
              />
            </label>
            <p className="text-sm text-[#a8a29a]">{tCopy(lang, "nickHelp")}</p>
            {nickIssue === "long" ? <p role="alert">{tCopy(lang, "nickLong")}</p> : null}
            {nickIssue === "words" ? <p role="alert">{tCopy(lang, "nickWords")}</p> : null}
            <p className="rounded-md border border-[#f7931a] p-3">
              {tCopy(lang, "privacyPng")} {tCopy(lang, "clockNote")}
            </p>
            {!privacyAck ? (
              <button type="button" className="ap-btn ap-btn-primary" onClick={() => void generatePng()}>
                {tCopy(lang, "makePng")}
              </button>
            ) : (
              <button type="button" className="ap-btn ap-btn-primary" onClick={() => void generatePng()}>
                {tCopy(lang, "makePng")}
              </button>
            )}
            {preview && meta ? (
              <div className="space-y-2">
                <img src={preview} alt={tCopy(lang, "textEquiv")} className="max-h-80 w-auto rounded" />
                <div>
                  <p className="font-medium">{tCopy(lang, "textEquiv")}</p>
                  <p>
                    {tCopy(lang, "cardN", { n: card.order })} · {meta.nickname || "—"}
                  </p>
                  <p className="ap-hash text-sm">{meta.generatedAt}</p>
                  <p className="ap-hash text-sm">{meta.nonce}</p>
                  <p className="ap-hash text-sm">{meta.hash}</p>
                  <p className="ap-hash text-sm">{meta.filename}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="ap-btn" onClick={downloadPng}>
                    {tCopy(lang, "downloadPng")}
                  </button>
                  <button type="button" className="ap-btn" onClick={() => void sharePng()}>
                    {tCopy(lang, "sharePng")}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
