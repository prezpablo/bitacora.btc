import { lazy, Suspense } from "react";
import type { EventHtmlRow } from "@/domain/event-html";
import { COMMUNITY_HUB, roomHub } from "@/domain/nav";
import { EventHtmlList } from "./event-html-list";
import { FeaturedEventBanner } from "./featured-event-banner";
import { HubIndex } from "./hub-index";
import { LazyMount } from "@/components/lazy-mount";
import { DeskSoft } from "./desk-soft";

const CommunityPinsBoard = lazy(() => import("./community-pins").then((m) => ({ default: m.CommunityPinsBoard })));
const ExperiencesBoard = lazy(() => import("./experiences").then((m) => ({ default: m.ExperiencesBoard })));
const CommunityFeedPanel = lazy(() => import("./community-feed").then((m) => ({ default: m.CommunityFeedPanel })));
const NetworkEvents = lazy(() => import("./network-events").then((m) => ({ default: m.NetworkEvents })));
const ContactBlock = lazy(() => import("./contact").then((m) => ({ default: m.ContactBlock })));
const ContributeQr = lazy(() => import("@/components/contribute-qr").then((m) => ({ default: m.ContributeQr })));

export function DeskComunidad({
  eventHtml,
  eager,
}: {
  eventHtml: EventHtmlRow[];
  eager: boolean;
}) {
  return (
    <section id="comunidad" data-room="comunidad" className="scroll-mt-[var(--header-offset)] space-y-6">
      <HubIndex {...roomHub("comunidad")} items={COMMUNITY_HUB} />
      <FeaturedEventBanner />
      <section id="anuncios" className="scroll-mt-[var(--header-offset)]" style={{ minHeight: "26rem" }}>
        <Suspense fallback={null}>
          <LazyMount fallback={<DeskSoft />} minHeight="26rem" eager={eager}>
            <CommunityPinsBoard />
          </LazyMount>
        </Suspense>
      </section>
      <section id="eventos" className="scroll-mt-[var(--header-offset)]">
        <EventHtmlList rows={eventHtml} />
        <div style={{ minHeight: "46rem" }}>
          <Suspense fallback={null}>
            <LazyMount fallback={<DeskSoft />} minHeight="46rem" eager={eager}>
              <NetworkEvents />
            </LazyMount>
          </Suspense>
        </div>
      </section>
      <section id="experiencias" className="scroll-mt-[var(--header-offset)]" style={{ minHeight: "28rem" }}>
        <Suspense fallback={null}>
          <LazyMount fallback={<DeskSoft />} minHeight="28rem" eager={eager}>
            <ExperiencesBoard />
          </LazyMount>
        </Suspense>
      </section>
      <section id="feed" className="scroll-mt-[var(--header-offset)]" style={{ minHeight: "38rem" }}>
        <Suspense fallback={null}>
          <LazyMount fallback={<DeskSoft />} minHeight="38rem" eager={eager}>
            <CommunityFeedPanel />
          </LazyMount>
        </Suspense>
      </section>
      <section id="contacto" className="scroll-mt-[var(--header-offset)]">
        <Suspense fallback={<DeskSoft />}>
          <LazyMount eager fallback={<DeskSoft />} minHeight="12rem">
            <ContactBlock />
          </LazyMount>
        </Suspense>
      </section>
      <section id="aportes" className="scroll-mt-[var(--header-offset)]">
        <Suspense fallback={<DeskSoft />}>
          <LazyMount eager fallback={<DeskSoft />} minHeight="8rem">
            <ContributeQr />
          </LazyMount>
        </Suspense>
      </section>
    </section>
  );
}
