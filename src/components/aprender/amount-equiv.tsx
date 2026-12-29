import { formatEquivalent, type FxCurrency } from "@/domain/aprender-fx";
import type { AppLang } from "@/lib/locale";

export function AmountEquiv({
  lang,
  sats,
  currency,
  label,
}: {
  lang: AppLang;
  sats: number;
  currency: FxCurrency;
  label: string;
}) {
  const eq = formatEquivalent(sats, currency, lang);
  return (
    <div className="space-y-0.5">
      <p className="font-medium">{label}</p>
      <p>
        {eq.sats} sats · <span className="ap-btc">{eq.btc} ₿</span>
      </p>
      <p className="ap-fx">
        ≈ {currency.symbol} {eq.local}
      </p>
    </div>
  );
}
