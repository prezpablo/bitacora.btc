import { labFor, labStopTitle } from "@/content/aprender/laboratorio-load";
import { unitsFor } from "@/content/aprender/load";
import { cuadernoDisplayStep, neighborPlaces, type AprenderPlace } from "@/domain/aprender-nav";
import { navigateAprender } from "@/lib/aprender-history";
import { tCopy } from "@/content/aprender/copy";
import { COPY, useAppLang, useT } from "@/lib/i18n";

function areaName(lang: ReturnType<typeof useAppLang>, place: AprenderPlace): string {
  if (place.kind === "album") return COPY[lang].aprenderAlbumLink;
  if (place.kind !== "area") return COPY[lang].navAprender;
  if (place.area === "cuaderno") return COPY[lang].aprenderCuaderno;
  if (place.area === "lecturas") return COPY[lang].aprenderLecturas;
  return COPY[lang].aprenderLaboratorio;
}

export function stepTitle(lang: ReturnType<typeof useAppLang>, place: AprenderPlace): string {
  if (place.kind === "album") return COPY[lang].aprenderAlbumLink;
  if (place.kind !== "area") return COPY[lang].navAprender;
  if (place.area === "lecturas") {
    if (place.paso === 1) return COPY[lang].learnWhat;
    if (place.paso === 2) return COPY[lang].navHistoria;
    if (place.paso === 3) return COPY[lang].learnMine;
    if (place.paso === 4) return COPY[lang].learnToday;
    if (place.paso === 5) return COPY[lang].learnReview;
    return COPY[lang].aprenderLecturas;
  }
  if (place.area === "laboratorio") {
    const pack = labFor(lang);
    if (place.paso === undefined) return pack.path.mapTitle;
    if (place.paso === 0) return pack.warmup.title;
    return labStopTitle(lang, place.paso);
  }
  const pack = unitsFor(lang);
  if (place.antes) return tCopy(lang, "beforeStart");
  if (place.paso === 1) return pack.u0.title;
  if (place.paso === 2) return pack.units[0]?.title ?? pack.u0.title;
  if (place.paso === 3) return pack.units[1]?.title ?? pack.u0.title;
  if (place.paso === 4) return pack.units[2]?.title ?? pack.u0.title;
  return COPY[lang].aprenderCuaderno;
}

function barPasoLabel(
  lang: ReturnType<typeof useAppLang>,
  place: AprenderPlace,
  t: ReturnType<typeof useT>,
): string {
  const cuaderno = cuadernoDisplayStep(place);
  if (cuaderno) return t("aprenderPasoDe", { n: cuaderno, total: 5 });
  if (place.kind === "area" && place.area === "lecturas" && place.paso) {
    return t("aprenderPasoDe", { n: place.paso, total: 5 });
  }
  if (place.kind === "area" && place.area === "laboratorio" && place.paso !== undefined) {
    return place.paso === 0 ? labFor(lang).warmup.title : t("aprenderParadaDe", { n: place.paso, total: 4 });
  }
  return crumbStep(lang, place);
}

function crumbStep(lang: ReturnType<typeof useAppLang>, place: AprenderPlace): string {
  if (place.kind !== "area" || (place.paso === undefined && !(place.area === "cuaderno" && place.antes))) return areaName(lang, place);
  if (place.area === "laboratorio" && place.paso !== undefined && place.paso >= 1) {
    return COPY[lang].aprenderParadaDe.replace("{n}", String(place.paso)).replace("{total}", "4");
  }
  if (place.area === "laboratorio" && place.paso === 0) return labFor(lang).warmup.title;
  return stepTitle(lang, place);
}

function shortCount(place: AprenderPlace): string {
  const cuaderno = cuadernoDisplayStep(place);
  if (cuaderno) return `${cuaderno}/5`;
  if (place.kind !== "area" || place.paso === undefined) return "";
  if (place.area === "laboratorio") return `${place.paso}/4`;
  if (place.area === "lecturas") return `${place.paso}/5`;
  return "";
}

function dots(place: AprenderPlace): number {
  if (place.kind === "album") return 0;
  if (place.kind !== "area") return 0;
  if (place.area === "lecturas") return 5;
  if (place.area === "laboratorio") return 4;
  return 5;
}

export function AprenderBar({ place }: { place: AprenderPlace }) {
  const lang = useAppLang();
  const t = useT();
  if (place.kind !== "area" && place.kind !== "album") return null;
  const cuadernoStep = cuadernoDisplayStep(place);
  const current = cuadernoStep ?? (place.kind === "area" ? (place.paso ?? 0) : 0);
  const total = dots(place);
  const progressText = cuadernoStep
    ? t("aprenderPasoDe", { n: cuadernoStep, total: 5 })
    : place.kind === "area" && place.area === "laboratorio" && place.paso && place.paso >= 1
      ? t("aprenderParadaDe", { n: place.paso, total: 4 })
      : place.kind === "area" && place.paso
        ? t("aprenderDe", { n: place.paso, total: place.area === "lecturas" ? 5 : 4 })
        : areaName(lang, place);

  return (
    <div className="aprender-bar">
      <a className="aprender-skip" href="#aprender-paso">
        {t("aprenderSaltarPaso")}
      </a>
      <nav className="aprender-bar-nav" aria-label={t("aprenderRuta")}>
        <button type="button" className="aprender-bar-back" onClick={() => navigateAprender({ kind: "hub" })}>
          <span aria-hidden="true">←</span>
          <span className="aprender-bar-back-label">{t("navAprender")}</span>
        </button>
        <p className="aprender-bar-crumb">
          <span className="aprender-bar-area">{areaName(lang, place)}</span>
          {place.kind === "area" && (place.paso !== undefined || (place.area === "cuaderno" && place.antes)) ? (
            <>
              <span aria-hidden="true"> · </span>
              <span aria-current="page">{barPasoLabel(lang, place, t)}</span>
            </>
          ) : (
            <span aria-current="page" className="sr-only">
              {areaName(lang, place)}
            </span>
          )}
        </p>
        <p className="aprender-bar-short" aria-hidden="true">
          {shortCount(place) || areaName(lang, place)}
        </p>
      </nav>
      <p className="aprender-bar-progress">{progressText}</p>
      {(cuadernoStep || (place.kind === "area" && place.paso !== undefined)) && total > 0 ? (
        <ol className="aprender-bar-dots" aria-hidden="true">
          {Array.from({ length: total }, (_, index) => {
            const n = index + 1;
            const on = place.kind === "area" && place.area === "laboratorio" ? place.paso === n : current === n;
            return <li key={n} className={on ? "is-on" : undefined} />;
          })}
        </ol>
      ) : null}
    </div>
  );
}

export function AprenderStepNav({ place }: { place: AprenderPlace }) {
  const lang = useAppLang();
  const t = useT();
  if (place.kind === "album") return null;
  if (place.kind !== "area" || (place.paso === undefined && !(place.area === "cuaderno" && place.antes))) return null;
  const { prev, next } = neighborPlaces(place);
  return (
    <div className="aprender-step-nav">
      {prev ? (
        <button type="button" className="aprender-step-prev" onClick={() => navigateAprender(prev)}>
          <span>
            {t("aprenderAnterior")}
            {prev.kind === "area" && prev.paso !== undefined
              ? ` · ${prev.area === "laboratorio" && prev.paso >= 1 ? t("aprenderParadaDe", { n: prev.paso, total: 4 }) : stepTitle(lang, prev)}`
              : ""}
          </span>
          <strong>{stepTitle(lang, prev)}</strong>
        </button>
      ) : (
        <span />
      )}
      {next ? (
        <button type="button" className="aprender-step-next" onClick={() => navigateAprender(next)}>
          <span>
            {t("aprenderSiguiente")}
            {next.kind === "area" && next.paso !== undefined && next.area === "laboratorio" && next.paso >= 1
              ? ` · ${t("aprenderParadaDe", { n: next.paso, total: 4 })}`
              : ""}
          </span>
          <strong>{stepTitle(lang, next)}</strong>
        </button>
      ) : null}
    </div>
  );
}
