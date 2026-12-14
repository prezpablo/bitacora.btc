import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Fila de acciones o enlaces que se parte sola.
 * Los grupos apilados del mapa siguen en `.m-stack`: esa grilla tiene reglas
 * propias en el CSS de móvil y no entra acá.
 */
export function ButtonGroup({
  children,
  label,
  className,
  id,
  ...rest
}: {
  children: ReactNode;
  label?: string;
  className?: string;
  id?: string;
} & Omit<ComponentProps<"div">, "className" | "id" | "children">) {
  return (
    <div
      role="group"
      id={id}
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
