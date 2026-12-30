import { lazy, Suspense } from "react";
import type { PulsePayload } from "@/domain";
import { LazyMount } from "@/components/lazy-mount";
import { ClientOnly } from "./client-only";
import { ConcienciaBlock } from "./conciencia";
import { HistoryTimeline } from "./history-timeline";
import { LearnIndex } from "./learn-index";
import { LearnQuiz } from "./learn-quiz";
import { AprenderApp } from "@/components/aprender/aprender-app";
import { AprenderUrlSync } from "@/components/aprender/aprender-url-sync";
import { MiningBlock } from "./mining-block";
import { NewsCycle } from "./news-cycle";
import { MapGate } from "@/components/map/map-gate";
import { GlobeFallback } from "@/components/map/globe-frame";
import { DeskSoft } from "./desk-soft";

const RoadmapWeb3 = lazy(() => import("./roadmap-web3").then((m) => ({ default: m.RoadmapWeb3 })));
const SoberaniaBlock = lazy(() => import("./soberania").then((m) => ({ default: m.SoberaniaBlock })));

export function DeskLlegar({
  pulse,
  pulseFetching,
}: {
  pulse: PulsePayload | null;
  pulseFetching: boolean;
}) {
  return (
    <>
      <section id="mapa" data-room="mapa" className="relative shrink-0 scroll-mt-[var(--header-offset)]">
        <ClientOnly fallback={<GlobeFallback />}>
          <MapGate embedded />
        </ClientOnly>
      </section>

      <section id="aprender" data-room="aprender" tabIndex={-1} className="relative z-10 bg-background pt-2 scroll-mt-[var(--header-offset)] space-y-6">
        <LearnIndex />
        <AprenderUrlSync />
        <AprenderApp />
        <section id="conciencia" className="scroll-mt-[var(--header-offset)] space-y-4">
          <ConcienciaBlock />
        </section>
        <section id="historia" className="scroll-mt-[var(--header-offset)]">
          <HistoryTimeline />
        </section>
        <section id="minado" className="scroll-mt-[var(--header-offset)] scroll-mb-[max(1rem,env(safe-area-inset-bottom))]">
          <MiningBlock />
        </section>
        <section id="pulso" className="scroll-mt-[var(--header-offset)]">
          <NewsCycle data={pulse} fetching={pulseFetching} />
        </section>
        <LearnQuiz />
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
      </section>
    </>
  );
}
