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
  const { deskHash, tab, sector, hash } = useDeskHash();
  const live = useInView("280px");
  const market = useDeskMarket({ sector, tab, hash, liveShown: live.shown });

  return (
    <SiteShell fill>
      <DeskSector name="llegar" active={sector === "llegar"}>
        <DeskLlegar
          pulse={market.pulse.data ?? market.extras.data?.pulse ?? null}
          pulseFetching={market.pulse.isFetching}
        />
      </DeskSector>

      <DeskSector name="comunidad" active={sector === "comunidad"}>
        <DeskComunidad eventHtml={eventHtml} eager={sector === "comunidad"} />
      </DeskSector>

      <DeskSector name="mercado" active={sector === "mercado"}>
        <DeskMercado liveRef={live.ref} data={market} />
      </DeskSector>

      <DeskSector name="pie" active={sector === "pie"}>
        <DeskPie deskHash={deskHash} />
      </DeskSector>
    </SiteShell>
  );
}
