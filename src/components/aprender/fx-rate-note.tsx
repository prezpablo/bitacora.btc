import { tCopy } from "@/content/aprender/copy";
import { COINGECKO_ATTRIBUTION } from "@/domain/data-sources";
import { formatMontevideoDay, type WalletFxQuote } from "@/domain/wallet-fx";
import type { AppLang } from "@/lib/locale";

export function FxRateNote({ lang, quote, id }: { lang: AppLang; quote: WalletFxQuote; id: string }) {
  if (quote.source !== "coingecko" || quote.at == null) {
    return (
      <p id={id} className="ap-fx">
        {tCopy(lang, "fxStaticRates")}
      </p>
    );
  }
  return (
    <p id={id} className="ap-fx">
      {tCopy(lang, "fxDailyBefore", { fecha: formatMontevideoDay(quote.at) })}
      <a
        href={COINGECKO_ATTRIBUTION.href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2"
      >
        Powered by CoinGecko
      </a>
      {tCopy(lang, "fxDailyAfter")}
    </p>
  );
}
