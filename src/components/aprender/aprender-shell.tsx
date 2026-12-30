import type { ReactNode } from "react";
import { lecturaByPaso, placeIsInside, placeIsStep, type AprenderPlace } from "@/domain/aprender-nav";
import { lecturaRead, markLecturaRead, type AprenderProgress } from "@/domain/aprender-progress";
import { useT } from "@/lib/i18n";
import { AprenderBar, AprenderStepNav } from "./aprender-bar";
import { AprenderHub } from "./aprender-hub";

export function AprenderShell({
  place,
  progress,
  ready = true,
  onSave,
  children,
}: {
  place: AprenderPlace;
  progress: AprenderProgress;
  ready?: boolean;
  onSave: (next: AprenderProgress) => void;
  children: ReactNode;
}) {
  const t = useT();
  const inside = placeIsInside(place);
  const step = placeIsStep(place);
  const lectura = place.kind === "area" && place.area === "lecturas" && place.paso ? lecturaByPaso(place.paso) : null;
  const showStepNav = place.kind === "area" && (place.paso !== undefined || Boolean(place.area === "cuaderno" && place.antes));
  const read = lectura ? lecturaRead(progress, lectura.id) : false;

  return (
    <div data-view={step ? "step" : inside ? "area" : "hub"} id="aprender-vista">
      {inside ? <AprenderBar place={place} /> : <AprenderHub progress={progress} />}
      {inside ? (
        <div id="aprender-paso" className="space-y-4">
          {children}
          {lectura ? (
            <p>
              <button
                type="button"
                className="aprender-hub-cta"
                onClick={() => onSave(markLecturaRead(progress, lectura.id))}
                disabled={!ready || read}
              >
                {read ? `✓ ${t("aprenderLeida")}` : t("aprenderMarcarLeida")}
              </button>
            </p>
          ) : null}
          {showStepNav ? <AprenderStepNav place={place} /> : null}
        </div>
      ) : null}
    </div>
  );
}
