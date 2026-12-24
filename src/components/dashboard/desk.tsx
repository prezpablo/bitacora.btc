import type { EventHtmlRow } from "@/domain/event-html";
import { SiteShell } from "@/components/site-header";
import { useInView } from "@/lib/in-view";
import { DeskComunidad } from "./desk-comunidad";
import { DeskLlegar } from "./desk-llegar";
import { DeskMercado } from "./desk-mercado";
import { DeskPie } from "./desk-pie";
import { DeskSector } from "./desk-sector";
import { useDeskHash } from "./use-desk-hash";
import { useDeskMarket } from "./use-desk-market";

export function Desk({ eventHtml = [] }: { eventHtml?: EventHtmlRow[] }) {
  const { tab, sector, hash } = useDeskHash();
  const live = useInView("280px");
  const market = useDeskMarket({ sector, tab, hash, liveShown: live.shown });
  const comunidadEager = sector === "comunidad";

  return (
    <SiteShell fill>
      <DeskSector name="llegar">
        <DeskLlegar
          pulse={market.pulse.data ?? market.extras.data?.pulse ?? null}
          pulseFetching={market.pulse.isFetching}
        />
      </DeskSector>

      <DeskSector name="comunidad">
        <DeskComunidad eventHtml={eventHtml} eager={comunidadEager} />
      </DeskSector>

      <DeskSector name="mercado">
        <DeskMercado liveRef={live.ref} data={market} />
      </DeskSector>

      <DeskSector name="pie">
        <DeskPie />
      </DeskSector>
    </SiteShell>
  );
}
