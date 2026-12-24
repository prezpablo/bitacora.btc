import type { ReactNode } from "react";
import type { DeskSector as DeskSectorName } from "@/domain/nav";

export function DeskSector({
  name,
  children,
}: {
  name: DeskSectorName;
  children: ReactNode;
}) {
  return (
    <div
      data-sector={name}
      className="scroll-free flex flex-col gap-3 sm:min-h-0 sm:flex-1 sm:gap-[1.618rem]"
    >
      {children}
    </div>
  );
}
