import { tCopy } from "@/content/aprender/copy";
import { COINGECKO_ATTRIBUTION } from "@/domain/data-sources";
import { formatMontevideoDay, type WalletFxQuote } from "@/domain/wallet-fx";
import type { AppLang } from "@/lib/locale";

export function FxRateNote({
  lang,
  quote,
  loading,
  id,
}: {
  lang: AppLang;
  quote: WalletFxQuote;
  loading: boolean;
  id: string;
}) {
  return (
    <div aria-live="polite">
      {loading ? (
        <p id={id} className="ap-fx">
          {tCopy(lang, "fxLoading")}
        </p>
      ) : quote.source !== "coingecko" || quote.at == null ? (
        <p id={id} className="ap-fx">
          {tCopy(lang, "fxStaticRates")}
        </p>
      ) : (
        <p id={id} className="ap-fx">
          {tCopy(lang, "fxDailyBefore", { fecha: formatMontevideoDay(quote.at) })}
          <a
            href={COINGECKO_ATTRIBUTION.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Powered by CoinGecko
            <span className="sr-only"> {tCopy(lang, "opensNewTab")}</span>
          </a>
          {tCopy(lang, "fxDailyAfter")}
        </p>
      )}
    </div>
  );
}
