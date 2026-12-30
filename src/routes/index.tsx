import { createFileRoute } from "@tanstack/react-router";
import { Desk } from "@/components/dashboard/desk";
import { getEventHtml } from "@/infrastructure/server-fns";
import { retainHomeSearch } from "@/domain/aprender-nav";

export const Route = createFileRoute("/")({
  validateSearch: retainHomeSearch,
  loader: () => getEventHtml(),
  component: Home,
});

function Home() {
  return <Desk eventHtml={Route.useLoaderData()} />;
}
