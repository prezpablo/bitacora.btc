import { tCopy } from "@/content/aprender/copy";
import type { AppLang } from "@/lib/locale";

export type AfterVerifyInfo = {
  calibration?: string;
  nextTitle?: string | null;
  onNext?: () => void;
  unitFinished?: string | null;
  cards?: number[];
  onSeeCard?: () => void;
};

export function AfterVerify({ lang, info }: { lang: AppLang; info?: AfterVerifyInfo }) {
  if (!info) return null;
  const cards = info.cards ?? [];
  return (
    <div className="space-y-2">
      {info.calibration ? <p className="ap-measure">{info.calibration}</p> : null}
      {info.unitFinished ? <p className="font-medium">{info.unitFinished}</p> : null}
      {cards.map((n) => (
        <p key={n} className="ap-ok rounded-md p-3" role="status">
          {tCopy(lang, "cardUnlocked", { n })}
          {info.onSeeCard ? (
            <>
              {" · "}
              <button type="button" className="ap-btn" onClick={info.onSeeCard}>
                {tCopy(lang, "seeCard")}
              </button>
            </>
          ) : null}
        </p>
      ))}
      {info.nextTitle && info.onNext ? (
        <button type="button" className="ap-btn ap-btn-primary" onClick={info.onNext}>
          {tCopy(lang, "nextScene", { title: info.nextTitle })}
        </button>
      ) : null}
    </div>
  );
}
