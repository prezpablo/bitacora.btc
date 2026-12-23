import { lazy, Suspense } from "react";
import { LazyMount } from "@/components/lazy-mount";
import { DATOS, useAppLang, useT } from "@/lib/i18n";
import { DeskSoft } from "./desk-soft";

const RoadmapWeb3 = lazy(() => import("./roadmap-web3").then((m) => ({ default: m.RoadmapWeb3 })));
const ContactBlock = lazy(() => import("./contact").then((m) => ({ default: m.ContactBlock })));
const SoberaniaBlock = lazy(() => import("./soberania").then((m) => ({ default: m.SoberaniaBlock })));

export function DeskPie({ deskHash }: { deskHash: string }) {
  const uiLang = useAppLang();
  const t = useT();
  return (
    <>
      <Suspense fallback={<DeskSoft />}>
        <RoadmapWeb3 />
      </Suspense>

      <section id="datos" className="scroll-mt-[var(--header-offset)] rounded-lg bg-card px-4 py-3 shadow-[var(--shadow-border)] sm:px-5">
        <details>
          <summary className="cursor-pointer text-sm font-medium text-foreground">
            {t("datosTitle")}
          </summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
            {DATOS[uiLang].map((block) => (
              <p key={block.title}>
                <span className="text-foreground">{block.title}.</span> {block.body}
              </p>
            ))}
          </div>
        </details>
      </section>

      <Suspense fallback={<DeskSoft />}>
        <LazyMount eager={deskHash === "soberania"} fallback={<DeskSoft />} minHeight="8rem">
          <SoberaniaBlock />
        </LazyMount>
      </Suspense>

      <section id="contacto" className="scroll-mt-[var(--header-offset)]">
        <Suspense fallback={<DeskSoft />}>
          <LazyMount eager={deskHash === "contacto"} fallback={<DeskSoft />} minHeight="12rem">
            <ContactBlock />
          </LazyMount>
        </Suspense>
      </section>
    </>
  );
}
