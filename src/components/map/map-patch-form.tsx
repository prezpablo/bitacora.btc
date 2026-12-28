import { useId, useRef, useState } from "react";
import { submitListingPatch, verifyListingPatch, cancelListingPatch } from "@/infrastructure/server-fns";
import { LEGAL } from "@/domain/legal-config";
import { asciiDomId } from "@/lib/dom-id";
import { liftAboveBar } from "@/lib/focus-clear";
import { useT } from "@/lib/i18n";
import { fieldErr } from "@/lib/field-err";
import { Button } from "@/components/ui/button";
import { CaptchaBox, type CaptchaTicket } from "./captcha";
import { PrivacyAccept } from "@/components/privacy-accept";
import { CargaProofStep } from "./carga-proof-step";
import { HoursEditor } from "./hours-editor";
import { LogoPicker } from "./logo-picker";
import { PayPicker } from "./pay-row";
import { SocialPicker } from "./social-row";
import { VouchCommunityPicker, type VouchPick } from "./vouch-community-picker";
import { daySlots, DAYS, type WeekHours } from "@/domain/hours";
import { editProofCanStart, editProofList } from "@/domain/edit-proof";
import { merchantMayUseCommunityVouch } from "@/domain/community-vouch";
import { hoursFromCsv, hoursToCsv, paysToCsv, socialsToCsv } from "@/domain/map-csv";
import { listingIsOurs } from "@/domain/listing-patch";
import type { PayKey } from "@/domain/pays";
import { SOCIAL_KEYS, linksFromPicked, type SocialKey } from "@/domain/socials";

function openHoursCsv(h: WeekHours) {
  return DAYS.some((d) => daySlots(h[d.key]).length) ? hoursToCsv(h) : "";
}

export function ListingPatchForm({
  listingId,
  name,
  description,
  address,
  notes,
  logo,
  hours,
  pays,
  links,
  lat,
  lon,
  isCommunity,
  onApplied,
  onClose,
}: {
  listingId: string;
  name: string;
  description?: string;
  address?: string;
  notes?: string;
  logo?: string;
  hours?: WeekHours;
  pays?: PayKey[];
  links?: { key?: string; url: string }[];
  lat: number;
  lon: number;
  isCommunity?: boolean;
  onApplied?: () => void;
  onClose?: () => void;
}) {
  const t = useT();
  const ours = listingIsOurs(listingId);
  const before = `${name} · ${lat.toFixed(5)},${lon.toFixed(5)}`;
  const disputeHref = `/?topic=dispute&listing=${encodeURIComponent(listingId)}&before=${encodeURIComponent(before)}#contacto`;
  const [nextName, setNextName] = useState(name);
  const [nextDesc, setNextDesc] = useState(description || "");
  const [nextAddr, setNextAddr] = useState(address || "");
  const [nextNotes, setNextNotes] = useState(notes || "");
  const [nextLogo, setNextLogo] = useState(logo || "");
  const [nextHours, setNextHours] = useState<WeekHours>(hours || hoursFromCsv(""));
  const [nextPays, setNextPays] = useState<PayKey[]>(pays || []);
  const [picked, setPicked] = useState<SocialKey[]>(() =>
    (links || []).map((l) => l.key).filter((k): k is SocialKey => Boolean(k && (SOCIAL_KEYS as readonly string[]).includes(k))),
  );
  const [handles, setHandles] = useState<Partial<Record<SocialKey, string>>>(() => {
    const h: Partial<Record<SocialKey, string>> = {};
    for (const l of links || []) {
      if (l.key && (SOCIAL_KEYS as readonly string[]).includes(l.key)) h[l.key as SocialKey] = l.url;
    }
    return h;
  });
  const [captchaOk, setCaptchaOk] = useState(false);
  const [privacyOk, setPrivacyOk] = useState(false);
  const ticketRef = useRef<CaptchaTicket | null>(null);
  function keepTicket(next: CaptchaTicket | null) {
    ticketRef.current = next;
  }
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const errId = useId();
  const hintId = useId();
  const nameBad = err === t("pinNeed");
  const captchaBad = err === t("captchaNeed") || err === t("captchaSlow");
  const privacyBad = err === t("privacyAcceptNeed");
  const [pending, setPending] = useState<{ id: string; token: string; vouch?: VouchPick } | null>(null);
  const [vouch, setVouch] = useState<VouchPick | null>(null);
  const priorLinks = links || [];
  const canProve = editProofCanStart(priorLinks);
  const mayVouch = merchantMayUseCommunityVouch({
    listingId,
    community: Boolean(isCommunity),
    merchantLinks: priorLinks,
  });
  const priorList = canProve ? editProofList(priorLinks) : vouch?.list || "";
  const proofReady = canProve || Boolean(mayVouch && vouch);
  const submitWhy = !proofReady
    ? mayVouch
      ? t("patchVouchNeed")
      : t("patchNoLinks")
    : !nextName.trim() || !captchaOk || !privacyOk
      ? t("reqHint")
      : "";

  function fail(code?: string) {
    if (code === "captcha") {
      setErr(t("captchaSlow"));
      setCaptchaOk(false);
    } else if (code === "rate") setErr(t("patchRate"));
    else if (code === "nochange") setErr(t("patchNochange"));
    else if (code === "move") setErr(t("patchMove"));
    else if (code === "notours") setErr(t("patchNotOurs"));
    else if (code === "nolinks") setErr(mayVouch ? t("patchVouchNeed") : t("patchNoLinks"));
    else if (code === "vouch" || code === "haslinks" || code === "notmerchant") setErr(t("patchVouchReject"));
    else if (code === "links" || code === "need") setErr(t("verifyNeedLink"));
    else if (code === "instagram") setErr(t("pinNoIg"));
    else if (code === "medium")
      setErr(vouch || pending?.vouch ? t("patchVouchProofReject", { name: (pending?.vouch || vouch)?.name || "", list: priorList }) : t("patchProofReject", { list: priorList }));
    else if (code === "proof") setErr(t("pinProofFail"));
    else if (code === "missing") setErr(t("patchMissing"));
    else if (code === "token") setErr(t("patchToken"));
    else if (code === "consent") setErr(t("patchConsent"));
    else setErr(t("patchFail"));
  }

  function send() {
    if (!nextName.trim()) {
      setErr(t("pinNeed"));
      return;
    }
    if (!proofReady) {
      setErr(mayVouch ? t("patchVouchNeed") : t("patchNoLinks"));
      return;
    }
    if (!privacyOk) {
      setErr(t("privacyAcceptNeed"));
      return;
    }
    const cap = ticketRef.current;
    if (!cap) {
      setErr(t("captchaNeed"));
      return;
    }
    setBusy(true);
    setErr("");
    void submitListingPatch({
      data: {
        listingId,
        name: nextName,
        description: nextDesc,
        address: isCommunity ? undefined : nextAddr,
        notes: isCommunity ? undefined : nextNotes,
        logo: nextLogo,
        hours: isCommunity ? undefined : openHoursCsv(nextHours),
        pays: isCommunity ? undefined : paysToCsv(nextPays),
        socials: socialsToCsv(linksFromPicked(picked, handles)),
        lat,
        lon,
        community: Boolean(isCommunity),
        vouchCommunityId: mayVouch ? vouch?.id : undefined,
        captchaId: cap.id,
        captcha: cap.answer,
        captchaNonce: cap.nonce,
        consent: true,
        textVersion: LEGAL.consentVersion,
        form: "patch",
      },
    })
      .then((res) => {
        if (res.ok && res.id && res.token) setPending({ id: res.id, token: res.token, vouch: mayVouch ? vouch || undefined : undefined });
        else fail(res.error);
      })
      .finally(() => setBusy(false));
  }

  if (pending) {
    return (
      <div className="space-y-2 rounded-md bg-elevated px-3 py-2 text-sm">
        <p className="text-muted-foreground">{t("patchPending")}</p>
        <CargaProofStep
          token={pending.token}
          busy={busy}
          err={err}
          note={
            pending.vouch
              ? t("patchVouchStep2", { name: pending.vouch.name, list: pending.vouch.list })
              : priorList
                ? t("patchStep2", { list: priorList })
                : t("patchNoLinks")
          }
          publicNote={t("patchProofPublic")}
          onCheck={(url) => {
            setBusy(true);
            setErr("");
            void verifyListingPatch({ data: { id: pending.id, token: pending.token, proof: url } })
              .then((res) => {
                if (res.ok) {
                  setPending(null);
                  onApplied?.();
                  onClose?.();
                } else fail(res.error);
              })
              .finally(() => setBusy(false));
          }}
          onCancel={() => {
            void cancelListingPatch({ data: { id: pending.id, token: pending.token } });
            setPending(null);
            onClose?.();
          }}
        />
        <p className="text-center text-xs text-pretty">
          <a className="text-primary underline underline-offset-2" href={`mailto:${LEGAL.privacyEmail}`}>
            {t("patchWriteUs")}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form
      id={`patch-form-${listingId}`}
      data-form="patch"
      className="m-form flex flex-col gap-2"
      onFocus={liftAboveBar}
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <p className="text-xs text-pretty text-muted-foreground">{t("patchLead")}</p>
      {canProve ? (
        <p className="text-sm text-pretty text-foreground">{t("patchProofWhere", { list: priorList })}</p>
      ) : mayVouch ? (
        <div className="space-y-2">
          <p className="text-sm text-pretty text-foreground">{t("patchVouchLead")}</p>
          <VouchCommunityPicker value={vouch} onChange={setVouch} />
        </div>
      ) : (
        <p className="text-sm text-pretty text-primary" role="alert">
          {t("patchNoLinks")}
        </p>
      )}
      {!ours ? <p className="text-xs text-pretty text-muted-foreground">{t("patchKept")}</p> : null}
      {!isCommunity ? <p className="text-xs text-pretty text-muted-foreground">{t("shopKeeper")}</p> : null}
      <p className="text-xs text-muted-foreground">{t("reqHint")}</p>
      <label className="block text-sm">
        {t("fldName")}{" "}
        <span className="text-primary" aria-hidden="true">
          *
        </span>
        <input className="mt-1 h-10 w-full rounded-md bg-elevated px-3 text-sm shadow-[var(--shadow-border)]" value={nextName} onChange={(e) => setNextName(e.target.value)} maxLength={200} aria-required="true" required {...fieldErr(errId, nameBad)} />
      </label>
      <label className="block text-sm">
        {t("fldDesc")}
        <textarea className="mt-1 min-h-16 w-full rounded-md bg-elevated px-3 py-2 text-sm shadow-[var(--shadow-border)]" value={nextDesc} onChange={(e) => setNextDesc(e.target.value)} maxLength={500} />
      </label>
      {!isCommunity ? (
        <>
          <label className="block text-sm">
            {t("fldAddr")}
            <input className="mt-1 h-10 w-full rounded-md bg-elevated px-3 text-sm shadow-[var(--shadow-border)]" value={nextAddr} onChange={(e) => setNextAddr(e.target.value)} maxLength={500} />
          </label>
          <label className="block text-sm">
            {t("fldNotes")}
            <textarea className="mt-1 min-h-16 w-full rounded-md bg-elevated px-3 py-2 text-sm shadow-[var(--shadow-border)]" value={nextNotes} onChange={(e) => setNextNotes(e.target.value)} maxLength={280} />
          </label>
        </>
      ) : null}
      <LogoPicker value={nextLogo} onChange={setNextLogo} />
      {!isCommunity ? (
        <>
          <HoursEditor value={nextHours} onChange={setNextHours} />
          <PayPicker value={nextPays} onChange={setNextPays} />
        </>
      ) : null}
      <SocialPicker
        picked={picked}
        handles={handles}
        hint={t("patchSocialHint")}
        onToggle={(k) => setPicked((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]))}
        onHandle={(k, v) => setHandles((h) => ({ ...h, [k]: v }))}
      />
      <p className="text-xs text-pretty text-muted-foreground">{t("patchProofPublic")}</p>
      <CaptchaBox
        ok={captchaOk}
        onOk={setCaptchaOk}
        onTicket={keepTicket}
        invalid={captchaBad}
        describedBy={captchaBad ? errId : undefined}
      />
      {err ? <p id={errId} role="alert" className="text-sm text-primary">{err}</p> : null}
      <div className="m-actions-slot grid grid-cols-2 gap-2">
        <div className="m-sticky">
          <div className="m-consent">
            <PrivacyAccept id={asciiDomId("privacy-patch", listingId)} variant="publish" keep="listing" checked={privacyOk} onChange={setPrivacyOk} invalid={privacyBad} describedBy={privacyBad ? errId : undefined} />
          </div>
          {submitWhy ? (
            <p id={hintId} className="m-submit-hint mb-2 text-center text-xs text-pretty text-muted-foreground">
              {submitWhy}
            </p>
          ) : null}
          <Button type="submit" className="m-primary min-h-11 w-full text-sm" disabled={busy || Boolean(submitWhy)} aria-describedby={submitWhy ? hintId : undefined}>
            {t("patchSubmit")}
          </Button>
        </div>
        <Button type="button" variant="outline" className="m-link min-h-11 w-full text-sm" onClick={() => onClose?.()}>
          {t("pinCancel")}
        </Button>
      </div>
      <p className="text-center text-xs text-pretty">
        <a className="font-medium text-primary underline underline-offset-2" href={`mailto:${LEGAL.privacyEmail}`}>
          {t("patchWriteUs")}
        </a>
      </p>
      <a href={disputeHref} className="block text-center text-xs text-primary no-underline hover:underline">
        {t("patchDispute")}
      </a>
    </form>
  );
}
