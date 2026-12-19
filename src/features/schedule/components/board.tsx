"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Filter,
  GraduationCap,
  Plus,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import { LiveSearch } from "@/components/shared/live-search";
import { StatusToast, type StatusNotice } from "@/components/ui/status-toast";
import { CenterPermission } from "@/constants/enums";
import { routes } from "@/constants/routes";
import { FailureNotice } from "@/features/management/components/form-controls";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { SidePanel } from "@/features/management/components/side-panel";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import { useSchedule } from "../hooks/use-schedule";
import type { Catalog, Draft, Week } from "../types";
import type { Command } from "../schemas";
import { clock, dateLabel, days, localTime, shift, slots } from "../time";
import { CatalogPanel, LessonPanel, titles } from "./panels";
import { Timeline } from "./timeline";

type Panel = Catalog | "filter" | Draft | null;
const clear = { teacher: 0, group: 0, seats: 0, free: -1, duration: 90 };
const catalogs = [
  ["room", DoorOpen],
  ["group", Users],
  ["teacher", GraduationCap],
] as const;

export function Board({
  center,
  initial,
  permissions,
}: {
  center: number;
  initial: Week;
  permissions: CenterPermission[];
}) {
  const { day, setDay, branch, setBranch, query, save } = useSchedule(center, initial);
  const data = query.data?.ok ? query.data.data : null;
  const [revision, revise] = useState(0);
  const [panel, setPanel] = useState<Panel>(null);
  const [notice, setNotice] = useState<StatusNotice | null>(null);
  const [search, setSearch] = useState("");
  const [filters, filter] = useState(clear);
  const [now, setNow] = useState<{ day: string; minutes: number } | null>(null);
  const [zoom, setZoom] = useState(false);
  const edit = permissions.includes(CenterPermission.ManageSchedule);
  const access = permissions.includes(CenterPermission.ManageAccess);
  useEffect(() => {
    const tick = () => setNow(localTime());
    tick();
    const timer = setInterval(tick, 30000);
    return () => clearInterval(timer);
  }, []);
  function open(value: Panel) {
    save.reset();
    setPanel(value);
  }
  function reset() {
    setSearch("");
    filter(clear);
  }
  function commit(input: Command) {
    if (save.isPending) return;
    save.mutate(input, {
      onSuccess(res) {
        if (!res.ok) return;
        if (input.kind === "lesson" || input.kind === "cancel") {
          setPanel(null);
          reset();
        } else {
          revise((n) => n + 1);
          setPanel(input.kind);
        }
        setNotice({
          tone: "success",
          title:
            input.kind === "cancel"
              ? "Dars bekor qilindi"
              : input.kind === "lesson"
                ? "Jadval saqlandi"
                : "Saqlandi",
          message: "",
        });
      },
    });
  }
  if (!data)
    return (
      <div role="status">
        {query.data?.ok === false ? (
          <FailureNotice failure={query.data} />
        ) : query.isError ? (
          "Jadval yuklanmadi."
        ) : (
          "Jadval yuklanmoqda…"
        )}
        {!query.isPending && (
          <button className={buttonClass} onClick={() => query.refetch()}>
            Qayta urinish
          </button>
        )}
      </div>
    );
  if (!branch)
    return (
      <div className="crm-panel p-6">
        Jadval uchun faol filial kerak.{" "}
        <Link className="underline" href={routes.branches + "?center=" + center}>
          Filiallar
        </Link>
      </div>
    );
  const lessons = data.lessons.filter((l) => l.day === day);
  const rooms = data.rooms.filter(
    (r) =>
      r.capacity >= filters.seats &&
      (filters.free < 0 ||
        !lessons.some(
          (l) => l.room_id === r.id && l.start < filters.free + filters.duration && l.end > filters.free,
        )),
  );
  const match = search.toLowerCase();
  const display = rooms.filter((r) => {
    const relevant = lessons.filter(
      (l) =>
        l.room_id === r.id &&
        (!filters.teacher || l.teacher_id === filters.teacher) &&
        (!filters.group || l.group_id === filters.group),
    );
    if ((filters.group || filters.teacher) && !relevant.length) return false;
    return (
      !match ||
      [
        r.name,
        r.equipment,
        ...relevant.flatMap((l) => [
          l.subject,
          data.groups.find((g) => g.id === l.group_id)?.name,
          data.teachers.find((t) => t.id === l.teacher_id)?.name,
        ]),
      ].some((s) => s?.toLowerCase().includes(match))
    );
  });
  const active = filters.teacher > 0 || filters.group > 0 || filters.seats > 0 || filters.free >= 0;
  const canPlan = edit && !!data.rooms.length && !!data.groups.length && !!data.teachers.length;
  const common = {
    data,
    center,
    edit,
    access,
    commit,
    close: () => open(null),
    busy: save.isPending,
    error: save.isError
      ? "Aloqa uzildi. Qayta urinib ko‘ring."
      : save.data && !save.data.ok
        ? save.data.status === 409
          ? "Dars boshqa oynada o‘zgargan. Panelni yopib, darsni qayta oching."
          : Object.values(save.data.errors ?? {}).flat()[0] || save.data.message
        : "",
  };
  function add() {
    const available = (room: number, t: number) =>
      !lessons.some((l) => l.room_id === room && l.start < t + filters.duration && l.end > t);
    const start =
      filters.free >= 0
        ? filters.free
        : (slots.find(
            (t) => t >= 480 && t + filters.duration <= 1200 && display.some((r) => available(r.id, t)),
          ) ?? 540);
    open({
      day,
      start,
      end: start + filters.duration,
      room_id: display.find((r) => available(r.id, start))?.id ?? display[0]?.id ?? data!.rooms[0].id,
      group_id: filters.group || undefined,
      teacher_id: filters.teacher || undefined,
    });
  }
  return (
    <section className="sb">
      <div className="sb-actions">
        <div className="sb-row">
          <Building2 className="crm-muted" size={19} />
          <CrmSelect
            aria-label="Filial"
            value={branch}
            onChange={(e) => {
              reset();
              setBranch(Number(e.target.value));
            }}
          >
            {data.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </CrmSelect>
        </div>
        <div className="sb-row sb-catalogs">
          {catalogs.map(([key, Icon]) => (
            <button key={key} className={buttonClass} onClick={() => open(key)}>
              <Icon size={16} />
              {titles[key]}
            </button>
          ))}
          {edit && (
            <button className={primaryButtonClass} disabled={!canPlan} onClick={add}>
              <Plus size={17} />
              Dars qo‘shish
            </button>
          )}
        </div>
      </div>
      {!canPlan && edit && (
        <p className="crm-panel p-4 text-sm">
          Dars qo‘shish uchun{" "}
          {[
            !data.rooms.length && "xona",
            !data.groups.length && "guruh",
            !data.teachers.length && "filialga biriktirilgan o‘qituvchi",
          ]
            .filter(Boolean)
            .join(", ")}{" "}
          kerak.
        </p>
      )}
      <div className="sb-panel">
        <div className="sb-actions sb-tools">
          <div className="sb-row">
            <label className="sb-date">
              <CalendarDays size={18} />
              {dateLabel(day)}
              <input
                type="date"
                aria-label="Sana"
                value={day}
                onChange={(e) => {
                  if (e.target.value) setDay(e.target.value);
                }}
              />
            </label>
            <div className="sb-weeks">
              <button aria-label="Oldingi hafta" onClick={() => setDay(shift(day, -7))}>
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setDay(localTime().day)}>Bugun</button>
              <button aria-label="Keyingi hafta" onClick={() => setDay(shift(day, 7))}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          <div className="sb-row">
            <LiveSearch value={search} onSearch={setSearch} placeholder="Xona, guruh, o‘qituvchi" />
            <button className={buttonClass} aria-pressed={active} onClick={() => open("filter")}>
              <Filter size={15} />
              Filtr
            </button>
            {(active || search) && (
              <button aria-label="Filtrni tozalash" onClick={reset}>
                <X size={18} />
              </button>
            )}
            <button aria-label="Jadvalni yangilash" disabled={query.isFetching} onClick={() => query.refetch()}>
              <RefreshCw size={16} className={query.isFetching ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
        <div className="sb-days">
          {days.map((title, i) => {
            const date = shift(data.monday, i);
            const count = data.lessons.filter((l) => l.day === date).length;
            return (
              <button key={date} aria-pressed={date === day} onClick={() => setDay(date)}>
                <strong>{date.slice(-2)}</strong>
                <span>
                  {title}
                  <small>{count} dars</small>
                </span>
                {now?.day === date && <i />}
              </button>
            );
          })}
        </div>
        <div className="sb-summary">
          <span>
            <b>{display.length}</b> xona <em>·</em>{" "}
            <b>{lessons.filter((l) => display.some((r) => r.id === l.room_id)).length}</b> dars
            {filters.free >= 0 && (
              <>
                {" "}
                · {clock(filters.free)}–{clock(filters.free + filters.duration)} bo‘sh
              </>
            )}
          </span>
          <span className="sb-legend">
            <i />
            Bo‘sh
            <i />
            Band
            <i />
            Hozir
          </span>
          <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
            {zoom ? "30 daqiqa" : "1 soat"} · {zoom ? "−" : "+"}
          </button>
        </div>
        {display.length ? (
          <Timeline
            {...{ data, day, lessons, zoom, filters, search, edit, canPlan, open }}
            rooms={display}
            now={now?.day === day ? now.minutes : null}
          />
        ) : (
          <div className="sb-empty">
            <DoorOpen size={30} />
            {data.rooms.length ? "Mos xona topilmadi" : "Xonalar hali kiritilmagan"}
            {data.rooms.length ? (
              <button className={buttonClass} onClick={reset}>
                Tozalash
              </button>
            ) : (
              edit && (
                <button className={buttonClass} onClick={() => open("room")}>
                  Xona qo‘shish
                </button>
              )
            )}
          </div>
        )}
      </div>
      {panel === "filter" ? (
        <SidePanel title="Jadval filtri" onClose={common.close}>
          <form
            className="sb-form"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const next = { ...clear };
              for (const key of Object.keys(clear) as (keyof typeof clear)[]) next[key] = Number(fd.get(key));
              filter(next);
              common.close();
            }}
          >
            <label>
              O‘qituvchi
              <CrmSelect name="teacher" defaultValue={filters.teacher}>
                <option value={0}>Barchasi</option>
                {data.teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </CrmSelect>
            </label>
            <label>
              Guruh
              <CrmSelect name="group" defaultValue={filters.group}>
                <option value={0}>Barchasi</option>
                {data.groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </CrmSelect>
            </label>
            <label>
              Kamida nechta o‘rin
              <input type="number" name="seats" min={0} max={1000} defaultValue={filters.seats} />
            </label>
            <label>
              Bo‘sh xonalarni topish
              <CrmSelect name="free" defaultValue={filters.free}>
                <option value={-1}>Istalgan vaqt</option>
                {slots
                  .filter((t) => t >= 360 && t <= 1320)
                  .map((t) => (
                    <option key={t} value={t}>
                      {clock(t)} dan
                    </option>
                  ))}
              </CrmSelect>
            </label>
            <label>
              Dars davomiyligi
              <CrmSelect name="duration" defaultValue={filters.duration}>
                {[30, 45, 60, 75, 90, 120].map((t) => (
                  <option value={t} key={t}>
                    {t} daqiqa
                  </option>
                ))}
              </CrmSelect>
            </label>
            <div className="sb-row">
              <button className={primaryButtonClass}>Qo‘llash</button>
              <button
                type="button"
                className={buttonClass}
                onClick={() => {
                  reset();
                  common.close();
                }}
              >
                Tozalash
              </button>
            </div>
          </form>
        </SidePanel>
      ) : (
        panel &&
        (typeof panel === "string" ? (
          <CatalogPanel
            key={revision}
            {...common}
            kind={panel}
            select={(id) => {
              filter({ ...clear, ...(panel === "teacher" ? { teacher: id } : { group: id }) });
              setSearch("");
              common.close();
            }}
          />
        ) : (
          <LessonPanel {...common} draft={panel} />
        ))
      )}
      {notice && <StatusToast notice={notice} onDismiss={() => setNotice(null)} />}
    </section>
  );
}
