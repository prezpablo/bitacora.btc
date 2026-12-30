import { useEffect, useState } from "react";
import {
  emptyProgress,
  readStoredProgress,
  touchVisit,
  writeProgress,
  type AprenderProgress,
} from "@/domain/aprender-progress";
import { USER_DATA_WIPED_EVENT } from "@/lib/storage-consent";

/** El primer pintado usa progreso vacío, igual que el SSR. localStorage entra después. */
export function useAprenderProgress() {
  const [progress, setProgress] = useState<AprenderProgress>(emptyProgress);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStoredProgress();
    if (stored.status === "unparseable") {
      setProgress(stored.progress);
      setReady(true);
      return;
    }
    const loaded = touchVisit(stored.progress);
    writeProgress(loaded);
    setProgress(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    const onWiped = () => setProgress(emptyProgress());
    window.addEventListener(USER_DATA_WIPED_EVENT, onWiped);
    return () => window.removeEventListener(USER_DATA_WIPED_EVENT, onWiped);
  }, []);

  const save = (next: AprenderProgress) => {
    writeProgress(next);
    setProgress(next);
  };

  return { progress, setProgress, ready, save };
}
