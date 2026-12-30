import { lazy, Suspense, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { StorageBanner } from "@/components/storage-banner";
import { BrandMark } from "@/components/dashboard/brand-mark";
import { SeoHead } from "@/components/seo-head";
import { SkipLink } from "@/components/skip-link";
import { ButtonGroup } from "@/components/ui/button-group";
import { COPY, useAppLang, useT } from "@/lib/i18n";
import { langFromQuery, legalHref, useLocale, withLangHref, type AppLang } from "@/lib/locale";
import { cn } from "@/lib/utils";
import { FOOTER_COMMUNITY_LINKS, FOOTER_PROJECT_LINKS, LANGUAGES, LEGAL_NAV, PRIMARY_NAV, SPY_SECTION_IDS, TELEGRAM_COMMUNITY, internalHash, navLabel, navUnderline, navUnderlineForLocation, sectionInPort, spyOf, type FooterLink, type NavItem } from "@/domain/nav";
import { placeFromLegacyHash } from "@/domain/aprender-nav";
import { navigateAprender } from "@/lib/aprender-history";
import { LEGAL } from "@/domain/legal-config";
import { BUILD_REV } from "@/build-rev";
import { roomPortTop, scrollDeskTo } from "@/lib/desk-scroll";

const ContributeQr = lazy(() => import("@/components/contribute-qr").then((m) => ({ default: m.ContributeQr })));

function navHref(item: NavItem, pathname: string) {
  if (item.href) return item.href;
  return pathname === "/" ? `#${item.hash}` : `/#${item.hash}`;
}

function LangSwitch() {
  const t = useT();
  const lang = useAppLang();
  const setLang = useLocale((s) => s.setLang);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = LANGUAGES.find((item) => item.id === lang) ?? LANGUAGES[0]!;

  useEffect(() => {
    if (!open) return;
    const selected = rootRef.current?.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]');
    selected?.focus();
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function pick(next: AppLang) {
    setLang(next);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function move(event: ReactKeyboardEvent<HTMLButtonElement>, dir: 1 | -1) {
    const options = [...(rootRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])];
    const index = options.indexOf(event.currentTarget);
    const next = options[index + dir];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  return (
    <>
      <div ref={rootRef} className="relative sm:hidden">
        <button
          ref={buttonRef}
          type="button"
          data-lang-select=""
          className="inline-flex h-11 min-h-11 items-center gap-1 rounded-md bg-elevated px-3 font-mono text-sm font-medium text-foreground shadow-[var(--shadow-border)]"
          aria-label={`${current.short} – ${t("langAria")}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls="lang-menu"
          onClick={() => setOpen((value) => !value)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            setOpen(true);
          }}
        >
          {current.short}
          <span aria-hidden="true">▾</span>
        </button>
        <ul
          id="lang-menu"
          role="listbox"
          aria-label={t("langAria")}
          hidden={!open}
          className="absolute right-0 z-[90] mt-1 min-w-[10.5rem] overflow-hidden rounded-md bg-card py-1 shadow-[var(--shadow-border)]"
        >
          {LANGUAGES.map((item) => (
            <li key={item.id} role="none">
              <button
                type="button"
                role="option"
                lang={item.id}
                aria-selected={item.id === lang}
                className={cn(
                  "flex h-11 min-h-11 w-full items-center gap-2 px-3 text-left text-sm",
                  item.id === lang ? "bg-primary font-medium text-primary-foreground" : "text-foreground hover:bg-elevated",
                )}
                onClick={() => pick(item.id)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") move(event, 1);
                  else if (event.key === "ArrowUp") move(event, -1);
                  else if (event.key === "Escape") {
                    event.preventDefault();
                    setOpen(false);
                    buttonRef.current?.focus();
                  }
                }}
              >
                <span className="w-7 font-mono">{item.short}</span>
                <span>{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div
        role="group"
        aria-label={t("langAria")}
        data-lang-buttons=""
        className="hidden items-center rounded-md bg-elevated p-0.5 shadow-[var(--shadow-border)] sm:inline-flex"
      >
        {LANGUAGES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLang(item.id)}
            className={cn(
              "inline-flex h-11 min-h-11 min-w-11 items-center justify-center rounded px-2.5 font-mono text-sm font-medium",
              lang === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
            aria-pressed={lang === item.id}
          >
            {item.short}
          </button>
        ))}
      </div>
    </>
  );
}

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const searchStr = useRouterState({ select: (s) => s.location.searchStr ?? String(s.location.search ?? "") });
  const hydrate = useLocale((s) => s.hydrate);
  const lang = useAppLang();
  const labels = COPY[lang];
  const headRef = useRef<HTMLElement>(null);
  const offsetRef = useRef(116);
  const lockRef = useRef<string | null>(null);
  const lockTimer = useRef(0);
  const legalPage = pathname === "/legal";
  const items = legalPage ? LEGAL_NAV : PRIMARY_NAV;
  const [spy, setSpy] = useState(() => (legalPage ? "privacidad" : "mapa"));

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const el = headRef.current;
    if (!el) return;
    const apply = () => {
      const h = el.getBoundingClientRect().height;
      offsetRef.current = h;
      document.documentElement.style.setProperty("--header-offset", `${Math.round(h + 8)}px`);
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [lang]);

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.replace(/^#/, "");
      const search = window.location.search || "";
      if (!legalPage && navUnderlineForLocation("", search) === "aprender") {
        setSpy("aprender");
        return;
      }
      if (!id && !legalPage) {
        onScroll();
        return;
      }
      setSpy(navUnderline(id, legalPage));
    };

    const onScroll = () => {
      if (lockRef.current) return;
      const portTop = roomPortTop(offsetRef.current);
      const rows: { id: string; top: number; bottom: number }[] = [];
      for (const id of SPY_SECTION_IDS) {
        const node = document.getElementById(id);
        if (!node || node.offsetParent === null) continue;
        const rect = node.getBoundingClientRect();
        rows.push({ id, top: rect.top, bottom: rect.bottom });
      }
      const current = sectionInPort(rows, portTop);
      if (legalPage) {
        if (!current) return;
        setSpy(current);
        return;
      }
      if (navUnderlineForLocation("", window.location.search || "") === "aprender") {
        setSpy("aprender");
        return;
      }
      if (!current) return;
      const room = spyOf(current);
      if (room) setSpy(room);
    };

    const go = (id: string) => {
      lockRef.current = id;
      setSpy(legalPage ? id : spyOf(id));
      const place = !legalPage && (pathname || "/") === "/" ? placeFromLegacyHash(id) : null;
      if (place) {
        navigateAprender(place, { hash: id });
      } else {
        const qs = window.location.search || "";
        const path = pathname || "/";
        history.replaceState(null, "", `${path}${qs}#${id}`);
        window.dispatchEvent(new Event("bitacora-desk"));
      }
      window.setTimeout(() => {
        scrollDeskTo(id);
      }, 40);
      window.clearTimeout(lockTimer.current);
      lockTimer.current = window.setTimeout(() => {
        lockRef.current = null;
      }, 1600);
      return true;
    };

    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]");
      if (!a || a.getAttribute("target") === "_blank") return;
      const id = internalHash(a.getAttribute("href") || "", {
        origin: window.location.origin,
        pathname: pathname || "/",
      });
      if (!id || id === "contenido") return;
      e.preventDefault();
      go(id);
    };

    const boxes = document.querySelectorAll(".scroll-free");
    boxes.forEach((box) => box.addEventListener("scroll", onScroll, { passive: true }));
    window.addEventListener("click", onClick, true);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("bitacora-desk", fromHash);
    window.addEventListener("bitacora-aprender", fromHash);
    window.addEventListener("popstate", fromHash);
    fromHash();
    const kicks = [0, 400, 1200, 2400].map((ms) => window.setTimeout(onScroll, ms));
    const ro = new ResizeObserver(() => onScroll());
    boxes.forEach((box) => ro.observe(box));
    return () => {
      kicks.forEach((id) => window.clearTimeout(id));
      ro.disconnect();
      window.clearTimeout(lockTimer.current);
      boxes.forEach((box) => box.removeEventListener("scroll", onScroll));
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("bitacora-desk", fromHash);
      window.removeEventListener("bitacora-aprender", fromHash);
      window.removeEventListener("popstate", fromHash);
    };
  }, [pathname, legalPage]);

  const forcedAprender = !legalPage && navUnderlineForLocation("", searchStr) === "aprender";
  const activeHash = forcedAprender ? "aprender" : spy || items[0]!.hash;

  return (
    <header ref={headRef} className="site-head sticky top-0 z-[80] isolate border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-1.5 sm:flex-nowrap sm:gap-[0.618rem] sm:px-[1.618rem] sm:py-[0.618rem]">
        <Link to="/" className="inline-flex min-h-11 items-center no-underline">
          <BrandMark compact />
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-[0.618rem]">
          <a
            href={TELEGRAM_COMMUNITY}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="sumate"
            aria-label={labels.navSumate}
            title={labels.navSumate}
            className="inline-flex h-11 min-h-11 items-center whitespace-nowrap rounded-md bg-primary px-2.5 text-sm font-medium text-white sm:px-3"
          >
            <span className="sm:hidden">{labels.navSumateShort}</span>
            <span className="hidden sm:inline">{labels.navSumate}</span>
          </a>
          <LangSwitch />
        </div>
      </div>
      <nav
        className="border-t border-border"
        aria-label={labels.navAria}
        lang={lang}
        data-underline={activeHash}
        data-destinos={legalPage ? undefined : items.map((n) => n.id).join(",")}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-4 px-1 sm:px-[1.618rem]">
          {items.map((item) => {
            const active = activeHash === item.hash;
            const href = legalPage ? `#${item.hash}` : navHref(item, pathname);
            const key = navLabel(item.id);
            return (
              <a
                key={`${lang}-${item.id}`}
                href={href}
                data-tab={item.id}
                data-on={active ? "1" : "0"}
                className={cn(
                  "inline-flex min-h-12 items-center justify-center border-b-2 px-0.5 text-center text-sm leading-tight no-underline sm:px-[0.618rem]",
                  active
                    ? "border-primary font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {labels[key]}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

const footerLinkClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-center text-sm text-foreground no-underline";

function FooterAnchor({ item, search }: { item: FooterLink; search: unknown }) {
  const t = useT();
  const lang = langFromQuery(search);
  const body = item.short ? (
    <>
      <span className="sm:hidden">{t(item.short)}</span>
      <span className="footer-rest"> {t(item.label)}</span>
    </>
  ) : (
    t(item.label)
  );
  if (!item.external && item.href.startsWith("/") && !item.href.includes("#")) {
    return (
      <Link to={item.href as "/mapa"} search={lang ? { lang } : {}} data-footer-mapa="" className={footerLinkClass}>
        {body}
      </Link>
    );
  }
  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 min-w-6 items-center justify-center px-2 text-center text-sm text-foreground no-underline" style={{ minHeight: "2.75rem", minWidth: "2.75rem" }}>
        {body}
      </a>
    );
  }
  return (
    <a
      href={withLangHref(item.href, search)}
      {...(item.id === "mapa" ? { "data-footer-mapa": "" } : {})}
      className="inline-flex min-h-6 min-w-6 items-center justify-center px-2 text-center text-sm text-foreground no-underline"
      style={{ minHeight: "2.75rem", minWidth: "2.75rem" }}
    >
      {body}
    </a>
  );
}

function FooterDisclosure({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div data-footer-disclosure="">
      <button
        type="button"
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 text-sm font-medium text-foreground lg:hidden"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !open) return;
          event.preventDefault();
          setOpen(false);
        }}
      >
        {label}
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      <p className="hidden text-center text-sm font-medium tracking-wide text-foreground uppercase lg:block">{label}</p>
      <ButtonGroup id={panelId} label={label} className={cn("justify-center", open ? "mt-1" : "mt-1 max-lg:hidden")}>
        {children}
      </ButtonGroup>
    </div>
  );
}

function SiteFooter() {
  const t = useT();
  const search = useRouterState({ select: (s) => s.location.searchStr ?? s.location.search });
  const rev = /^[0-9a-f]{7,40}$/i.test(BUILD_REV) ? BUILD_REV.slice(0, 7).toLowerCase() : "";
  return (
    <footer data-site-footer className="site-foot border-t border-border bg-background pb-[env(safe-area-inset-bottom,0px)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-3 py-4 sm:px-[1.618rem]">
        <p className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 px-1 text-center text-sm leading-snug text-muted-foreground">
          <span className="font-display tracking-wide text-foreground">{t("initiative")}</span>
          <span className="inline-flex min-h-6 min-w-6 items-center justify-center">
            <img
              src="/latam-cripto-mom.jpg"
              alt="Latam Cripto Mom"
              width={20}
              height={20}
              loading="lazy"
              decoding="async"
              className="size-5 rounded-full object-cover sm:size-6"
            />
          </span>
          <span className="hidden sm:inline">
            <a href="https://bitacorabtc.org" className="inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-2">
              Bitácora<span className="text-brand-ink">btc</span>.org
            </a>
            {" · "}
            {t("taglineShort")}
          </span>
        </p>
        <nav aria-label={t("footerNavAria")} className="grid grid-cols-1 items-start gap-3 lg:grid-cols-3 lg:gap-6">
          <FooterDisclosure label={t("footerProject")}>
            {FOOTER_PROJECT_LINKS.map((item) => (
              <FooterAnchor key={item.id} item={item} search={search} />
            ))}
          </FooterDisclosure>
          <FooterDisclosure label={t("footerCommunity")}>
            {FOOTER_COMMUNITY_LINKS.map((item) => (
              <FooterAnchor key={item.id} item={item} search={search} />
            ))}
          </FooterDisclosure>
          <div data-footer-group="legal" data-expanded="always" className="flex flex-col items-center gap-1 text-center">
            <p id="footer-legal-label" className="text-sm font-medium tracking-wide text-foreground uppercase">
              {t("footerLegal")}
            </p>
            <ButtonGroup data-footer-legal="" aria-labelledby="footer-legal-label" className="justify-center">
              <a data-legal="aviso" href={legalHref("aviso", String(search || ""))} className={footerLinkClass}>
                {t("legalAviso")}
              </a>
              <a data-legal="privacidad" href={legalHref("privacidad", String(search || ""))} className={footerLinkClass}>
                {t("legalPrivacy")}
              </a>
              <a data-legal="cookies" href={legalHref("cookies", String(search || ""))} className={footerLinkClass}>
                {t("legalCookies")}
              </a>
              <a data-legal="accesibilidad" href={legalHref("accesibilidad", String(search || ""))} className={footerLinkClass}>
                {t("legalA11y")}
              </a>
              <a data-legal="terminos" href={legalHref("terminos", String(search || ""))} className={footerLinkClass}>
                {t("legalTerms")}
              </a>
              <a data-legal="rights" href={`mailto:${LEGAL.privacyEmail}`} className={footerLinkClass}>
                {t("footerRights")}
              </a>
            </ButtonGroup>
          </div>
        </nav>
        <div className="flex justify-center">
          <span className="scroll-mt-[var(--header-offset)]">
            <Suspense fallback={null}>
              <ContributeQr footer />
            </Suspense>
          </span>
        </div>
        {rev ? (
          <p className="text-center">
            <a
              href={`https://github.com/prezpablo/bitacora.btc/commit/${rev}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${rev} – ${t("footerCode")}`}
              className="inline-flex min-h-11 items-center font-mono text-sm text-foreground"
            >
              {rev}
            </a>
          </p>
        ) : null}
      </div>
    </footer>
  );
}

export function SiteShell({ children, fill = false }: { children: ReactNode; fill?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background" style={{ paddingBottom: "var(--storage-pad, 0px)" }}>
      <div className={cn("site-shell flex flex-1 flex-col", fill && "site-fill")}>
        <SkipLink />
        <SeoHead />
        <SiteHeader />
        <main
          id="contenido"
          className={cn(
            "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-3 sm:gap-[1.618rem] sm:px-[1.618rem]",
            fill ? "py-2" : "py-4 sm:py-[1.618rem] lg:py-[2.618rem]",
          )}
        >
          {children}
        </main>
      </div>
      <SiteFooter />
      <StorageBanner />
    </div>
  );
}
