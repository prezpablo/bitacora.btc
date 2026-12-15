import type { ReactNode } from "react";
import { useInView } from "@/lib/in-view";

export function LazyMount({
  children,
  fallback,
  rootMargin = "240px",
  minHeight,
  eager = false,
}: {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
  minHeight?: string;
  /** Render now. Hash targets must exist even when they start below the fold. */
  eager?: boolean;
}) {
  const { ref, shown } = useInView(rootMargin);
  const on = eager || shown;
  return (
    <div ref={ref} style={!on && minHeight ? { minHeight } : undefined}>
      {on ? children : fallback}
    </div>
  );
}
