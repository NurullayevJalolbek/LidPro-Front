"use client";

import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function LiveSearch({ value = "", onSearch, placeholder, maxLength, className = "w-56 max-w-full" }: {
  value?: string; onSearch: (text: string) => void; placeholder: string; maxLength?: number; className?: string;
}) {
  const [text, setText] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(onSearch);
  useEffect(() => { latest.current = onSearch; }, [onSearch]);
  useEffect(() => {
    setText(value);
    return () => clearTimeout(timer.current);
  }, [value]);

  function search(input: string, immediate = false) {
    setText(input);
    clearTimeout(timer.current);
    const query = input.trim();
    if (query === value) return;
    if (!query || immediate) latest.current(query);
    else timer.current = setTimeout(() => latest.current(query), 250);
  }

  return <label className={"crm-input flex min-w-0 items-center gap-2 rounded-xl px-3 py-2 text-sm focus-within:outline-2 " + className}>
    <Search size={16} className="shrink-0" aria-hidden />
    <input aria-label="Qidiruv" type="search" className="w-full min-w-0 bg-transparent outline-none" value={text}
      maxLength={maxLength} placeholder={placeholder} onChange={event => search(event.target.value)}
      onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); search(text, true); } }} />
  </label>;
}
