import { useEffect, useRef, useState } from "react";
import {
  APRENDER_PROGRESS_EVENT,
  emptyProgress,
  readStoredProgress,
  touchVisit,
  writeProgress,
  type AprenderProgress,
} from "@/domain/aprender-progress";
import { USER_DATA_WIPED_EVENT } from "@/lib/storage-consent";

function loadProgress(): AprenderProgress {
  const stored = readStoredProgress();
  if (stored.status === "unparseable") return stored.progress;
  const loaded = touchVisit(stored.progress);
  writeProgress(loaded);
  return loaded;
}

/** El primer pintado usa progreso vacío, igual que el SSR. localStorage entra después. */
export function useAprenderProgress() {
  const [progress, setProgress] = useState<AprenderProgress>(emptyProgress);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  readyRef.current = ready;

  useEffect(() => {
    setProgress(loadProgress());
    setReady(true);
  }, []);

  useEffect(() => {
    const sync = () => {
      const stored = readStoredProgress();
      setProgress(stored.progress);
    };
    const onWiped = () => setProgress(emptyProgress());
    window.addEventListener(APRENDER_PROGRESS_EVENT, sync);
    window.addEventListener(USER_DATA_WIPED_EVENT, onWiped);
    return () => {
      window.removeEventListener(APRENDER_PROGRESS_EVENT, sync);
      window.removeEventListener(USER_DATA_WIPED_EVENT, onWiped);
    };
  }, []);

  const save = (next: AprenderProgress) => {
    if (!readyRef.current) return false;
    const ok = writeProgress(next);
    setProgress(next);
    return ok;
  };

  return { progress, setProgress, ready, save };
}
