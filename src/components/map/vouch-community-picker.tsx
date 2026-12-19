import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { searchVouchCommunities } from "@/infrastructure/server-fns";
import { useT } from "@/lib/i18n";

export type VouchPick = { id: string; name: string; list: string };

export function VouchCommunityPicker({
  value,
  onChange,
}: {
  value: VouchPick | null;
  onChange: (next: VouchPick | null) => void;
}) {
  const t = useT();
  const listId = useId();
  const inputId = useId();
  const box = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState(value?.name || "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [hits, setHits] = useState<VouchPick[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const timer = window.setTimeout(() => {
      void searchVouchCommunities({ data: { q: q.trim() } })
        .then((rows) => {
          setHits(rows);
          setLoading(false);
        })
        .catch(() => {
          setHits([]);
          setLoading(false);
        });
    }, 200);
    return () => window.clearTimeout(timer);
  }, [q, open]);

  useEffect(() => {
    function onDoc(ev: MouseEvent) {
      if (!box.current?.contains(ev.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  function pick(hit: VouchPick) {
    onChange(hit);
    setQ(hit.name);
    setOpen(false);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(hits.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const hit = hits[active];
      if (hit) pick(hit);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={box} className="relative space-y-1">
      <label className="block text-sm" htmlFor={inputId}>
        {t("patchVouchPick")}
        <input
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && hits[active] ? `${listId}-${active}` : undefined}
          className="mt-1 h-10 w-full rounded-md bg-elevated px-3 text-sm shadow-[var(--shadow-border)]"
          value={q}
          placeholder={t("patchVouchSearch")}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(0);
            if (value) onChange(null);
          }}
          onKeyDown={onKey}
        />
      </label>
      {value?.list ? <p className="text-xs text-pretty text-muted-foreground">{t("patchVouchNetworks", { list: value.list })}</p> : null}
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md bg-background py-1 shadow-[var(--shadow-border)]"
        >
          {loading ? <li className="px-3 py-2 text-xs text-muted-foreground">{t("loading")}</li> : null}
          {!loading && !hits.length ? <li className="px-3 py-2 text-xs text-muted-foreground">{t("patchVouchEmpty")}</li> : null}
          {hits.map((hit, i) => (
            <li key={hit.id} id={`${listId}-${i}`} role="option" aria-selected={value?.id === hit.id}>
              <button
                type="button"
                className={`block w-full px-3 py-2 text-left text-sm ${i === active ? "bg-elevated" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(hit)}
              >
                <span className="font-medium text-foreground">{hit.name}</span>
                {hit.list ? <span className="mt-0.5 block text-xs text-muted-foreground">{hit.list}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
