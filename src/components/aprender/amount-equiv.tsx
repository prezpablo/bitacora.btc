import { formatEquivalent, type FxCurrency } from "@/domain/aprender-fx";
import type { AppLang } from "@/lib/locale";

export function AmountEquiv({
  lang,
  sats,
  currency,
  label,
  hideLabel = false,
}: {
  lang: AppLang;
  sats: number;
  currency: FxCurrency;
  label: string;
  hideLabel?: boolean;
}) {
  const eq = formatEquivalent(sats, currency, lang);
  return (
    <span className="block space-y-0.5">
      <span className={hideLabel ? "sr-only" : "block font-medium"}>{label}</span>
      <span className="block">
        {eq.sats} sats · <span className="ap-btc">{eq.btc} ₿</span>
      </span>
      <span className="ap-fx block">≈ {eq.local}</span>
    </span>
  );
}
