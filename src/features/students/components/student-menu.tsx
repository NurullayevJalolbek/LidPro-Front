"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import { CrmIcon } from "@/components/ui/crm-icon";
import { studentSections } from "../enums";

export function StudentMenu({ center, activePath }: { center: number; activePath: string }) {
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const active = activePath.startsWith("/students");
  return (
    <>
      <button type="button" className="crm-nav-icon" aria-label="O‘quvchilar" title="O‘quvchilar"
        data-section-active={active || undefined} popoverTarget={id}
        onClick={(event) => {
          const anchor = event.currentTarget.getBoundingClientRect();
          menu.current?.style.setProperty("left", (anchor.right + 7) + "px");
          menu.current?.style.setProperty("top", Math.max(8, Math.min(anchor.top - 7, window.innerHeight - 200)) + "px");
        }}><CrmIcon name="students" /></button>
      <div id={id} ref={menu} popover="auto" className="crm-student-popover">
        <p>O‘quvchilar</p>
        <nav aria-label="O‘quvchilar bo‘limlari">
          {studentSections.map(({ path, label, icon }) => (
            <Link key={path} href={path + "?center=" + center} aria-current={path === activePath || (activePath === "/students/archive" && path === "/students") ? "page" : undefined}
              onClick={() => menu.current?.hidePopover()}>
              <CrmIcon name={icon} className="size-4" />{label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
