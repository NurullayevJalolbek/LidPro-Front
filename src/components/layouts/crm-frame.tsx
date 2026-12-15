"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CrmIcon } from "@/components/ui/crm-icon";

import { ConnectionIndicator } from "@/features/network/components/connection-indicator";
import { crmThemeCookie } from "@/constants/theme";

export function CrmFrame({
  initialTheme,
  title,
  navigation,
  account,
  children,
}: {
  initialTheme: "light" | "dark";
  title: string;
  navigation: ReactNode;
  account: ReactNode;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState(initialTheme);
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

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    setTheme(next);
    document.cookie = `${crmThemeCookie}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }

  return (
    <div ref={frame} className="crm-frame" data-theme={theme}>
      {navigation}
      <div className="min-w-0">
        <header ref={header} className="crm-header flex items-center justify-between gap-2">
          <h1 className="min-w-0 wrap-anywhere text-base font-bold tracking-tight sm:text-2xl">{title}</h1>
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
        {children}
      </div>
    </div>
  );
}
