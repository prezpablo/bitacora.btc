import { useId, type ReactNode } from "react";
import { PrivacyAccept } from "@/components/privacy-accept";
import { Button } from "@/components/ui/button";
import type { WeekHours } from "@/domain/hours";
import type { PayKey } from "@/domain/pays";
import { linksFromPicked, type SocialKey } from "@/domain/socials";
import { formatStreet, type StreetHit } from "@/infrastructure/address";
import { liftAboveBar } from "@/lib/focus-clear";
import type { AppLang } from "@/lib/locale";
import { useT } from "@/lib/i18n";
import { fieldErr } from "@/lib/field-err";
import { AddressSearch } from "./address-search";
import { CaptchaBox, type CaptchaTicket } from "./captcha";
import { HoursEditor } from "./hours-editor";
import { LogoPicker } from "./logo-picker";
import { PayPicker } from "./pay-row";
import { SocialPicker } from "./social-row";

export type CommForm = {
  slug: string;
  name: string;
  description: string;
  logo: string;
};

export const EMPTY_COMM_FORM: CommForm = { slug: "", name: "", description: "", logo: "" };

export function MapComposeForm({
  kind,
  lang,
  shopName,
  shopDesc,
  shopNotes,
  shopHours,
  shopPays,
  shopAddr,
  addrHit,
  shopLogo,
  form,
  picked,
  handles,
  captchaOk,
  privacyOk,
  linkOk = true,
  formErr,
  near,
  onShopName,
  onShopDesc,
  onShopNotes,
  onShopHours,
  onShopPays,
  onShopAddr,
  onAddrHit,
  onShopLogo,
  onForm,
  onToggleSocial,
  onHandle,
  onCaptcha,
  onTicket,
  onPrivacy,
  onPickAddress,
  onPublish,
  onCancel,
  shopGate = null,
  pinOnWater = false,
}: {
  kind: "comercio" | "comunidad";
  lang: AppLang;
  shopName: string;
  shopDesc: string;
  shopNotes: string;
  shopHours: WeekHours;
  shopPays: PayKey[];
  shopAddr: string;
  addrHit: StreetHit | null;
  shopLogo: string;
  form: CommForm;
  picked: SocialKey[];
  handles: Partial<Record<SocialKey, string>>;
  captchaOk: boolean;
  privacyOk: boolean;
  linkOk?: boolean;
  formErr: string;
  near?: { lat: number; lon: number } | null;
  onShopName: (v: string) => void;
  onShopDesc: (v: string) => void;
  onShopNotes: (v: string) => void;
  onShopHours: (v: WeekHours) => void;
  onShopPays: (v: PayKey[]) => void;
  onShopAddr: (v: string) => void;
  onAddrHit: (v: StreetHit | null) => void;
  onShopLogo: (v: string) => void;
  onForm: (fn: (f: CommForm) => CommForm) => void;
  onToggleSocial: (k: SocialKey) => void;
  onHandle: (k: SocialKey, v: string) => void;
  onCaptcha: (ok: boolean) => void;
  onTicket: (t: CaptchaTicket | null) => void;
  onPrivacy: (ok: boolean) => void;
  onPickAddress: (hit: StreetHit) => void;
  onPublish: () => void;
  onCancel: () => void;
  shopGate?: ReactNode;
  pinOnWater?: boolean;
}) {
  const t = useT();
  const errId = useId();
  const hintId = useId();
  const nameBad = formErr === t("pinNeed") || formErr === t("fldName");
  const slugBad = formErr === t("needSlug") || formErr === t("slugTaken");
  const captchaBad = formErr === t("captchaNeed") || formErr === t("captchaSlow");
  const privacyBad = formErr === t("privacyAcceptNeed");
  const socialOk = linksFromPicked(picked, handles).length > 0;
  // Comercio: pin + nombre + una red + captcha + privacidad + vínculo. Comunidad no pide vínculo. La dirección es opcional.
  const shopReady = Boolean(shopName.trim()) && captchaOk && privacyOk && linkOk && socialOk && !pinOnWater;
  const commReady = Boolean(form.name.trim()) && captchaOk && privacyOk && socialOk && !pinOnWater;
  const named = kind === "comunidad" ? Boolean(form.name.trim()) : Boolean(shopName.trim());
  const ready = kind === "comunidad" ? commReady : shopReady;
  const blockedTitle = pinOnWater
    ? t("pinOnWater")
    : !socialOk && named && captchaOk && privacyOk && (kind === "comunidad" || linkOk)
      ? t("needSocial")
      : t("reqHint");
  const submitWhy = ready ? "" : blockedTitle;
  if (kind === "comercio") {
    return (
      <form
        data-form="upload"
        className="m-form flex flex-col gap-2"
        noValidate
        onFocus={liftAboveBar}
        onSubmit={(e) => {
          e.preventDefault();
          if (shopReady) onPublish();
        }}
      >
        <p className="text-sm font-medium text-foreground">{t("cargaStep1")}</p>
        <p className="text-sm text-pretty text-muted-foreground">{t("joinWho")}</p>
        <p className="text-sm text-pretty text-muted-foreground">{t("composeHow")}</p>
        <p className="text-xs text-pretty text-muted-foreground">{t("shopKeeper")}</p>
        <p className="text-xs text-muted-foreground">{t("reqHint")}</p>
        {pinOnWater ? (
          <p role="alert" className="text-sm text-short">
            {t("pinOnWater")}
          </p>
        ) : null}
        <label className="block text-sm">
          {t("fldName")}{" "}
          <span className="text-primary" aria-hidden="true">
            *
          </span>
          <input
            className="mt-1 h-10 w-full rounded-md bg-elevated px-3 text-sm shadow-[var(--shadow-border)]"
            value={shopName}
            onChange={(e) => onShopName(e.target.value)}
            maxLength={200}
            placeholder={t("phName")}
            aria-required="true"
            required
            {...fieldErr(errId, nameBad)}
          />
        </label>
        <label className="block text-sm">
          {t("fldDesc")}
          <textarea
            className="mt-1 min-h-16 w-full rounded-md bg-elevated px-3 py-2 text-sm shadow-[var(--shadow-border)]"
            value={shopDesc}
            onChange={(e) => onShopDesc(e.target.value)}
            maxLength={500}
            placeholder={t("phDesc")}
          />
        </label>
        <label className="block text-sm">
          {t("fldNotes")}
          <textarea
            className="mt-1 min-h-16 w-full rounded-md bg-elevated px-3 py-2 text-sm shadow-[var(--shadow-border)]"
            value={shopNotes}
            onChange={(e) => onShopNotes(e.target.value)}
            maxLength={280}
            placeholder={t("phNotes")}
          />
        </label>
        <AddressSearch
          value={shopAddr}
          hit={addrHit}
          near={near}
          onChange={(v) => {
            onShopAddr(v);
            if (!addrHit || v.trim() !== formatStreet(addrHit, lang)) onAddrHit(null);
          }}
          onPick={onPickAddress}
        />
        <LogoPicker value={shopLogo} onChange={onShopLogo} />
        <HoursEditor value={shopHours} onChange={onShopHours} />
        <PayPicker value={shopPays} onChange={onShopPays} />
        <SocialPicker picked={picked} handles={handles} onToggle={onToggleSocial} onHandle={onHandle} />
        {shopGate}
        <p data-proof-public="" className="text-xs text-pretty text-muted-foreground">{t("patchProofPublic")}</p>
        <CaptchaBox key="shop" ok={captchaOk} onOk={onCaptcha} onTicket={onTicket} invalid={captchaBad} describedBy={captchaBad ? errId : undefined} />
        {formErr ? <p id={errId} role="alert" className="text-sm text-short">{formErr}</p> : null}
        <div className="m-actions-slot flex flex-col gap-2">
          <div className="m-sticky">
            <div className="m-consent">
              <PrivacyAccept id="privacy-map-shop" variant="publish" keep="listing" checked={privacyOk} onChange={onPrivacy} invalid={privacyBad} describedBy={privacyBad ? errId : undefined} />
            </div>
            {submitWhy ? <p id={hintId} className="m-submit-hint mb-2 text-center text-xs text-pretty text-muted-foreground">{submitWhy}</p> : null}
            <Button type="submit" className="m-primary min-h-11 w-full text-sm" disabled={!shopReady} aria-describedby={submitWhy ? hintId : undefined}>
              {t("proposeShop")}
            </Button>
          </div>
          <Button type="button" variant="outline" className="m-link w-full" onClick={onCancel}>
            {t("pinCancel")}
          </Button>
        </div>
      </form>
    );
  }
  return (
    <form
      data-form="upload"
      className="m-form flex flex-col gap-2"
      noValidate
      onFocus={liftAboveBar}
      onSubmit={(e) => {
        e.preventDefault();
        if (commReady) onPublish();
      }}
    >
      <p className="text-sm font-medium text-foreground">{t("cargaStep1")}</p>
      <p className="text-sm text-pretty text-muted-foreground">{t("composeHow")}</p>
      <p className="text-xs text-muted-foreground">{t("reqHint")}</p>
      {pinOnWater ? (
        <p role="alert" className="text-sm text-short">
          {t("pinOnWater")}
        </p>
      ) : null}
      <label className="block text-sm">
        {t("fldName")}{" "}
        <span className="text-primary" aria-hidden="true">
          *
        </span>
        <input
          className="mt-1 h-10 w-full rounded-md bg-elevated px-3 text-sm shadow-[var(--shadow-border)]"
          placeholder={t("phCommName")}
          value={form.name}
          onChange={(e) => onForm((f) => ({ ...f, name: e.target.value }))}
          maxLength={200}
          aria-required="true"
          required
          {...fieldErr(errId, nameBad)}
        />
      </label>
      <label className="block text-sm">
        {t("fldSlug")}
        <input
          className="mt-1 h-10 w-full rounded-md bg-elevated px-3 text-sm shadow-[var(--shadow-border)]"
          placeholder={t("phSlug")}
          value={form.slug}
          onChange={(e) => onForm((f) => ({ ...f, slug: e.target.value }))}
          maxLength={200}
          {...fieldErr(errId, slugBad)}
        />
      </label>
      <label className="block text-sm">
        {t("fldDesc")}
        <textarea
          className="mt-1 min-h-16 w-full rounded-md bg-elevated px-3 py-2 text-sm shadow-[var(--shadow-border)]"
          placeholder={t("phCommDesc")}
          value={form.description}
          onChange={(e) => onForm((f) => ({ ...f, description: e.target.value }))}
          maxLength={500}
        />
      </label>
      <LogoPicker value={form.logo} onChange={(logo) => onForm((f) => ({ ...f, logo }))} />
      <SocialPicker picked={picked} handles={handles} onToggle={onToggleSocial} onHandle={onHandle} />
      <p data-proof-public="" className="text-xs text-pretty text-muted-foreground">{t("patchProofPublic")}</p>
      <CaptchaBox key="comm" ok={captchaOk} onOk={onCaptcha} onTicket={onTicket} invalid={captchaBad} describedBy={captchaBad ? errId : undefined} />
      {formErr ? <p id={errId} role="alert" className="text-sm text-short">{formErr}</p> : null}
      <div className="m-actions-slot flex flex-col gap-2">
        <div className="m-sticky">
          <div className="m-consent">
            <PrivacyAccept id="privacy-map-comm" variant="publish" keep="listing" checked={privacyOk} onChange={onPrivacy} invalid={privacyBad} describedBy={privacyBad ? errId : undefined} />
          </div>
          {submitWhy ? <p id={hintId} className="m-submit-hint mb-2 text-center text-xs text-pretty text-muted-foreground">{submitWhy}</p> : null}
          <Button type="submit" className="m-primary min-h-11 w-full text-sm" disabled={!commReady} aria-describedby={submitWhy ? hintId : undefined}>
            {t("publishComm")}
          </Button>
        </div>
        <Button type="button" variant="outline" className="m-link w-full" onClick={onCancel}>
          {t("pinCancel")}
        </Button>
      </div>
    </form>
  );
}
