import { useEffect, useState } from "react";
import { slowNet } from "@/lib/net";

export function useDeskFetch() {
  const [allowFetch, setAllowFetch] = useState(false);
  const [clockReady, setClockReady] = useState(false);
  const [liveOk, setLiveOk] = useState(false);
  useEffect(() => {
    setClockReady(true);
  }, []);
  useEffect(() => {
    setAllowFetch(true);
    const n = window.setTimeout(() => setLiveOk(true), slowNet() ? 10_000 : 400);
    return () => window.clearTimeout(n);
  }, []);
  return { allowFetch, clockReady, liveOk };
}
