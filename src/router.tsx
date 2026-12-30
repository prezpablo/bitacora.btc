import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent, AppNotFound } from "@/lib/error-component";
import { cspNonce } from "@/lib/csp-nonce";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const nonce = cspNonce();
  return createRouter({
    routeTree,
    defaultErrorComponent: AppErrorComponent,
    defaultNotFoundComponent: AppNotFound,
    // Aprender keeps its place in the query string. The default reset jumps
    // back to the top a moment after the step opens and hides the controls.
    scrollRestoration: ({ location }) => {
      const search = location.searchStr || "";
      return !/[?&]aprender=/.test(search);
    },
    ...(nonce ? { ssr: { nonce } } : {}),
  });
}
