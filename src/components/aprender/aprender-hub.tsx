import { hubCards, progressLabel } from "@/domain/aprender-hub";
import type { AprenderProgress } from "@/domain/aprender-progress";
import { navigateAprender } from "@/lib/aprender-history";
import { useAppLang, useT } from "@/lib/i18n";

export function AprenderHub({ progress }: { progress: AprenderProgress }) {
  const lang = useAppLang();
  const t = useT();
  const cards = hubCards(lang, progress);

  return (
    <div className="aprender-hub space-y-4">
      <header className="space-y-3">
        <h2 id="aprender-hub-title" tabIndex={-1} className="font-display text-3xl font-bold sm:text-4xl">
          {t("navAprender")}
        </h2>
        <p className="ap-measure text-base leading-relaxed">{t("aprenderHubLead")}</p>
      </header>
      <div className="grid gap-4 lg:grid-cols-3">
        {cards.map((card) => {
          const label = progressLabel(lang, card.done, card.total, card.started);
          const action = card.started ? t("aprenderContinuar") : card.area === "laboratorio" ? t("aprenderEmpezar") : t("aprenderContinuar");
          return (
            <article key={card.area} className="aprender-hub-card">
              <div className="flex items-start justify-between gap-2">
                <span className="aprender-hub-icon" aria-hidden="true">
                  {card.area === "cuaderno" ? "▤" : card.area === "lecturas" ? "▭" : "⚗"}
                </span>
                <p className="text-sm text-muted-foreground">{card.meta}</p>
              </div>
              <h3 className="font-display text-2xl font-bold">{card.title}</h3>
              <p className="aprender-hub-lead leading-relaxed">{card.lead}</p>
              <ol className="space-y-2">
                {card.steps.map((step, index) => (
                  <li key={step.key}>
                    <button
                      type="button"
                      className="aprender-hub-step"
                      onClick={() => navigateAprender(step.place)}
                    >
                      <span className="aprender-hub-mark" aria-hidden="true">
                        {step.done ? "✓" : card.area === "laboratorio" && step.key !== "entrada" ? step.key : index + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-left">{step.label}</span>
                      <span className="sr-only">{step.done ? t("aprenderHecha") : t("aprenderPendiente")}</span>
                      {step.done ? <span className="text-sm">{t("aprenderHecha")}</span> : null}
                    </button>
                  </li>
                ))}
              </ol>
              <div className="mt-auto space-y-2">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span>{t("aprenderProgreso")}</span>
                  <strong>{label}</strong>
                </div>
                <div
                  className="aprender-hub-bar"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={card.total}
                  aria-valuenow={card.done}
                  aria-label={`${card.title}: ${label}`}
                >
                  <span style={{ width: `${card.total ? (card.done / card.total) * 100 : 0}%` }} />
                </div>
                <button
                  type="button"
                  className="aprender-hub-cta"
                  onClick={() => navigateAprender(card.continuePlace)}
                >
                  {action} →
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {progress.u0.done ? (
        <p>
          <button type="button" className="aprender-hub-album" onClick={() => navigateAprender({ kind: "album" })}>
            {t("aprenderAlbumLink")} →
          </button>
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">{t("aprenderGuardado")}</p>
    </div>
  );
}
