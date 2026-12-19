"use client";

import { createContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";

import { ConnectionIndicator } from "@/features/network/components/connection-indicator";
import { ChevronsRight } from "lucide-react";
import { crmRailCookie, crmThemeCookie } from "@/constants/theme";

export const HeaderSlot = createContext<HTMLDivElement | null>(null);

export function CrmFrame({
  initialExpanded,
  initialTheme,
  title,
  navigation,
  account,
  children,
}: {
  initialExpanded: boolean;
  initialTheme: "light" | "dark";
  title: string;
  navigation: ReactNode;
  account: ReactNode;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(initialExpanded);
  const [theme, setTheme] = useState(initialTheme);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const header = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!header.current || !frame.current) return;
    const element = header.current;
    const container = frame.current;
    const updateHeight = () => container.style.setProperty("--crm-header-height", element.offsetHeight + "px");
    updateHeight();

    const observer = new ResizeObserver(updateHeight);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const dark = theme === "dark";
  const themeLabel = dark ? "Kun rejimiga o‘tish" : "Tun rejimiga o‘tish";

  function toggleRail() {
    setExpanded(!expanded);
    document.cookie = `${crmRailCookie}=${expanded ? "compact" : "expanded"}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    setTheme(next);
    document.cookie = `${crmThemeCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  return (
    <div ref={frame} className="crm-frame" data-theme={theme} data-expanded={expanded}>
      <aside className="crm-rail flex flex-col items-center">
        {navigation}
        <button type="button" className="crm-rail-toggle" onClick={toggleRail}
          aria-controls="crm-navigation" aria-expanded={expanded}
          aria-label={expanded ? "Menyuni yig‘ish" : "Menyuni kengaytirish"}>
          <ChevronsRight size={16} aria-hidden="true" />
        </button>
      </aside>
      <div className="min-w-0">
        <header ref={header} className="crm-header flex items-center justify-between gap-2">
          <h1 className="min-w-0 wrap-anywhere text-base font-bold tracking-tight sm:text-2xl">{title}</h1>
          <div ref={setSlot} className="crm-header-slot mr-auto min-w-0 empty:hidden" />
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <ConnectionIndicator />
            <span className="crm-language items-center gap-2 rounded-xl px-3 text-xs font-semibold" title="O‘zbek tili">
              <CrmIcon name="globe" className="size-4" />
              UZ
            </span>
            <details className="crm-notifications relative">
              <summary className="crm-icon-button" aria-label="Bildirishnomalar" title="Bildirishnomalar">
                <CrmIcon name="bell" />
              </summary>
              <div className="crm-popover">
                <p className="text-sm font-semibold">Bildirishnomalar</p>
                <p className="crm-muted mt-1 text-sm">Yangi bildirishnomalar yo‘q.</p>
              </div>
            </details>
            <button className="crm-icon-button" type="button" aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
              <CrmIcon name={dark ? "sun" : "moon"} />
            </button>
            {account}
          </div>
        </header>
        <HeaderSlot.Provider value={slot}>{children}</HeaderSlot.Provider>
      </div>
    </div>
  );
}
