import { useEffect, useState } from "react";
import { staticWalletFx, type WalletFxQuote } from "@/domain/wallet-fx";
import { getWalletFx } from "@/infrastructure/server-fns";

export type WalletFxState = {
  loading: boolean;
  quote: WalletFxQuote;
};

/** In-memory for this visit only. The daily snapshot lives on the server. */
export function useWalletFx(): WalletFxState {
  const [state, setState] = useState<WalletFxState>({ loading: true, quote: staticWalletFx() });
  useEffect(() => {
    let live = true;
    void getWalletFx()
      .then((next) => {
        if (live) setState({ loading: false, quote: next });
      })
      .catch(() => {
        if (live) setState({ loading: false, quote: staticWalletFx() });
      });
    return () => {
      live = false;
    };
  }, []);
  return state;
}
