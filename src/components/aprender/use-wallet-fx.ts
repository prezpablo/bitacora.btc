import { useEffect, useState } from "react";
import { staticWalletFx, type WalletFxQuote } from "@/domain/wallet-fx";
import { getWalletFx } from "@/infrastructure/server-fns";

/** In-memory for this visit only. The daily snapshot lives on the server. */
export function useWalletFx(): WalletFxQuote {
  const [quote, setQuote] = useState<WalletFxQuote>(staticWalletFx);
  useEffect(() => {
    let live = true;
    void getWalletFx()
      .then((next) => {
        if (live) setQuote(next);
      })
      .catch(() => {
        if (live) setQuote(staticWalletFx());
      });
    return () => {
      live = false;
    };
  }, []);
  return quote;
}
