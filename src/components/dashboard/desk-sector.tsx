import type { ReactNode } from "react";
import type { DeskSector as DeskSectorName } from "@/domain/nav";
import { cn } from "@/lib/utils";

export function DeskSector({
  name,
  active,
  children,
}: {
  name: DeskSectorName;
  active: boolean;
  children: ReactNode;
}) {
  const hideWhenIdle = name !== "pie";
  return (
    <div
      data-sector={name}
      suppressHydrationWarning
      className={cn(
        name === "pie"
          ? "scroll-free flex flex-col gap-3 sm:min-h-0 sm:flex-1 sm:gap-[1.618rem]"
          : "scroll-free flex-col gap-3 sm:min-h-0 sm:flex-1 sm:gap-[1.618rem]",
        active ? (name === "pie" ? undefined : "flex") : "hidden",
      )}
      aria-hidden={!active || undefined}
      {...(hideWhenIdle && !active ? { inert: true } : {})}
    >
      {children}
    </div>
  );
}
