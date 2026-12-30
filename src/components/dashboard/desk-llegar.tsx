import { lazy, Suspense } from "react";
import type { PulsePayload } from "@/domain";
import { LazyMount } from "@/components/lazy-mount";
import { ClientOnly } from "./client-only";
import { ConcienciaBlock } from "./conciencia";
import { HistoryTimeline } from "./history-timeline";
import { LearnIndex } from "./learn-index";
import { LearnQuiz } from "./learn-quiz";
import { AprenderApp } from "@/components/aprender/aprender-app";
import { AprenderShell } from "@/components/aprender/aprender-shell";
import { AprenderUrlSync } from "@/components/aprender/aprender-url-sync";
import { useAprenderLocation } from "@/components/aprender/use-aprender-location";
import { placeIsStep } from "@/domain/aprender-nav";
import { useAprenderProgress } from "@/components/aprender/use-aprender-progress";
import { MiningBlock } from "./mining-block";
import { NewsCycle } from "./news-cycle";
import { MapGate } from "@/components/map/map-gate";
import { GlobeFallback } from "@/components/map/globe-frame";
import { DeskSoft } from "./desk-soft";
import "@/components/aprender/aprender.css";

const RoadmapWeb3 = lazy(() => import("./roadmap-web3").then((m) => ({ default: m.RoadmapWeb3 })));
const SoberaniaBlock = lazy(() => import("./soberania").then((m) => ({ default: m.SoberaniaBlock })));

export function DeskLlegar({
  pulse,
  pulseFetching,
}: {
  pulse: PulsePayload | null;
  pulseFetching: boolean;
}) {
  const { place } = useAprenderLocation();
  const { progress, save, ready } = useAprenderProgress();
  const inside = place.kind === "area";
  const lecturaPaso = place.kind === "area" && place.area === "lecturas" ? place.paso : undefined;
  const showLectura = (paso: number) =>
    place.kind === "area" && place.area === "lecturas" && (!lecturaPaso || lecturaPaso === paso);
  const showHubTail = !inside;

  return (
    <>
      <section id="mapa" data-room="mapa" className="relative shrink-0 scroll-mt-[var(--header-offset)]">
        <ClientOnly fallback={<GlobeFallback />}>
          <MapGate embedded />
        </ClientOnly>
      </section>

      <section
        id="aprender"
        data-room="aprender"
        data-view={place.kind === "hub" ? "hub" : placeIsStep(place) ? "step" : "area"}
        tabIndex={-1}
        className="relative z-10 bg-background pt-2 scroll-mt-[var(--header-offset)] space-y-6"
      >
        <div hidden>
          <LearnIndex />
        </div>
        <AprenderUrlSync />
        <AprenderShell place={place} progress={progress} ready={ready} onSave={save}>
          {place.kind === "album" || (place.kind === "area" && place.area !== "lecturas") ? <AprenderApp /> : null}
          {showLectura(1) ? (
            <section id="conciencia" className="scroll-mt-[var(--header-offset)] space-y-4">
              <ConcienciaBlock />
            </section>
          ) : null}
          {showLectura(2) ? (
            <section id="historia" className="scroll-mt-[var(--header-offset)]">
              <HistoryTimeline />
            </section>
          ) : null}
          {showLectura(3) ? (
            <section id="minado" className="scroll-mt-[var(--header-offset)] scroll-mb-[max(1rem,env(safe-area-inset-bottom))]">
              <MiningBlock />
            </section>
          ) : null}
          {showLectura(4) ? (
            <section id="pulso" className="scroll-mt-[var(--header-offset)]">
              <NewsCycle data={pulse} fetching={pulseFetching} />
            </section>
          ) : null}
          {showLectura(5) ? <LearnQuiz /> : null}
        </AprenderShell>
        {showHubTail ? (
          <>
            <Suspense fallback={<DeskSoft />}>
              <LazyMount eager fallback={<DeskSoft />} minHeight="12rem">
                <RoadmapWeb3 />
              </LazyMount>
            </Suspense>
            <Suspense fallback={<DeskSoft />}>
              <LazyMount eager fallback={<DeskSoft />} minHeight="8rem">
                <SoberaniaBlock />
              </LazyMount>
            </Suspense>
          </>
        ) : null}
      </section>
    </>
  );
}
