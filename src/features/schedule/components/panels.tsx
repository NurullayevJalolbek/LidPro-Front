import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { routes } from "@/constants/routes";
import { SidePanel } from "@/features/management/components/side-panel";
import { CrmSelect } from "@/features/management/components/selection-controls";
import { buttonClass, primaryButtonClass } from "@/features/management/components/styles";
import { RequiredMark } from "@/components/ui/required-mark";
import type { Command } from "../schemas";
import type { Catalog, Draft, Item, Room, Week } from "../types";
import { clock, dateLabel, days, slots, weekday } from "../time";

export const titles = { room: "Xonalar", group: "Guruhlar", teacher: "O‘qituvchilar" };
type Common = {
  data: Week;
  center: number;
  edit: boolean;
  access: boolean;
  commit: (cmd: Command) => void;
  close: () => void;
  busy: boolean;
  error: string;
};

export function CatalogPanel({
  kind,
  data,
  center,
  edit,
  access,
  commit,
  close,
  busy,
  error,
  select,
}: Common & { kind: Catalog; select: (id: number) => void }) {
  const [item, setItem] = useState<Item | null>(null);
  const [text, setText] = useState("");
  const rows = kind === "room" ? data.rooms : kind === "group" ? data.groups : data.teachers;
  const room = data.rooms.find((r) => r.id === item?.id);
  const field = kind === "room" ? "room_id" : kind === "group" ? "group_id" : "teacher_id";
  const noun = kind === "room" ? "Xona" : "Guruh";
  const matches = rows.filter((r) => r.name.toLowerCase().includes(text.trim().toLowerCase()));
  return (
    <SidePanel title={titles[kind]} onClose={close} preventClose={busy}>
      <div className="sb-form">
        <div className="sb-actions">
          <span className="crm-muted">{data.branches.find((b) => b.id === data.branch_id)?.name}</span>
          {edit && kind !== "teacher" && (
            <button className={primaryButtonClass} onClick={() => setItem({ name: "", id: 0 })}>
              <Plus size={16} />
              {noun} qo‘shish
            </button>
          )}
          {access && kind === "teacher" && (
            <Link href={routes.users + "?center=" + center} className={buttonClass}>
              Xodimlar
              <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
        {kind === "teacher" && (
          <p className="crm-muted text-sm">
            Filialga biriktirilgan, lavozim turi “O‘qituvchi” bo‘lgan faol xodimlar. Kerakli o‘qituvchini bosib,
            darslarini ajrating.
          </p>
        )}
        {item && kind !== "teacher" && (
          <form
            key={item.id}
            className="sb-form crm-panel p-4"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const base = {
                id: item.id || undefined,
                branch_id: data.branch_id!,
                name: String(fd.get("name")).trim(),
              };
              commit(
                kind === "room"
                  ? { ...base, kind, capacity: Number(fd.get("capacity")), equipment: String(fd.get("equipment")) }
                  : { ...base, kind },
              );
            }}
          >
            <label>
              {noun} nomi <RequiredMark />
              <input name="name" required maxLength={80} defaultValue={item.name} autoFocus />
            </label>
            {kind === "room" && (
              <>
                <label>
                  Sig‘im <RequiredMark />
                  <input
                    name="capacity"
                    type="number"
                    min={1}
                    max={1000}
                    required
                    defaultValue={room?.capacity ?? 16}
                  />
                </label>
                <label>
                  Jihozlar
                  <input
                    name="equipment"
                    placeholder="Proyektor, doska"
                    maxLength={150}
                    defaultValue={room?.equipment ?? ""}
                  />
                </label>
              </>
            )}
            {error && (
              <p role="alert" className="crm-error-text">
                {error}
              </p>
            )}
            <div className="sb-row">
              <button className={primaryButtonClass} disabled={busy}>
                Saqlash
              </button>
              <button type="button" className={buttonClass} disabled={busy} onClick={() => setItem(null)}>
                Bekor qilish
              </button>
            </div>
          </form>
        )}
        <label className="sb-search">
          <Search size={15} />
          <input type="search" placeholder="Qidiruv" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div>
          {matches.map((row) => {
            const week = data.lessons.filter((l) => l[field] === row.id);
            const detail =
              "size" in row
                ? row.size + " o‘quvchi"
                : "position" in row
                  ? row.position
                  : (row as Room).capacity + " o‘rin";
            return (
              <div key={row.id} className="sb-record">
                <button type="button" disabled={kind === "room"} onClick={() => select(row.id)}>
                  <b>{row.name}</b>
                  <small>
                    {detail} · Haftada {week.length} dars
                  </small>
                </button>
                {kind !== "teacher" && edit && (
                  <button aria-label={row.name + " tahrirlash"} onClick={() => setItem(row)}>
                    <Pencil size={16} />
                  </button>
                )}
              </div>
            );
          })}
          {!matches.length && <p className="crm-muted">Ma’lumot topilmadi</p>}
        </div>
      </div>
    </SidePanel>
  );
}

export function LessonPanel({ data, edit, commit, close, busy, error, draft }: Common & { draft: Draft }) {
  const [day, setDay] = useState(draft.day);
  const [start, setStart] = useState(draft.start);
  const [end, setEnd] = useState(draft.end);
  const [room, setRoom] = useState(draft.room_id);
  const [group, setGroup] = useState(draft.group_id ?? 0);
  const [teacher, setTeacher] = useState(draft.teacher_id ?? 0);
  const [repeat, setRepeat] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [extra, setExtra] = useState<number[]>([]);
  const occupied = data.lessons.filter(
    (l) => l.id !== draft.id && l.day === day && l.start < end && l.end > start,
  );
  const selected = data.groups.find((g) => g.id === group);
  const classroom = data.rooms.find((r) => r.id === room);
  const conflict = occupied.some((l) => l.room_id === room)
    ? "Xona band"
    : occupied.some((l) => l.group_id === group)
      ? "Guruh band"
      : occupied.some((l) => l.teacher_id === teacher)
        ? "O‘qituvchi band"
        : (selected?.size ?? 0) > (classroom?.capacity ?? 0)
          ? "Xona sig‘imi yetmaydi"
          : "";
  const title = draft.id ? (edit ? "Darsni tahrirlash" : "Dars ma’lumotlari") : "Dars qo‘shish";
  return (
    <SidePanel title={title} onClose={close} preventClose={busy}>
      <form
        className="sb-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!edit || busy || deleting || conflict) return;
          const fd = new FormData(event.currentTarget);
          commit({
            kind: "lesson",
            branch_id: data.branch_id!,
            day,
            start,
            end,
            room_id: room,
            group_id: group,
            teacher_id: teacher,
            subject: String(fd.get("subject")).trim(),
            id: draft.id,
            version: draft.version,
            ...(repeat
              ? { weeks: Number(fd.get("weeks")), weekdays: [...new Set([weekday(day) + 1, ...extra])] }
              : {}),
          });
        }}
      >
        <div className="sb-info">
          <strong>
            {classroom?.name} · {clock(start)} – {clock(end)}
          </strong>
          <p>
            {day && dateLabel(day)} · {end - start} daqiqa · {selected?.size ?? 0}/{classroom?.capacity} o‘rin
          </p>
        </div>
        <fieldset disabled={!edit || busy || deleting} className="sb-form">
          <label>
            Fan <RequiredMark />
            <input
              required
              name="subject"
              maxLength={80}
              placeholder="Masalan, Matematika"
              defaultValue={draft.subject}
            />
          </label>
          <label>
            Guruh <RequiredMark />
            <CrmSelect required value={group || ""} onChange={(e) => setGroup(Number(e.target.value))}>
              <option value="">Guruhni tanlang</option>
              {data.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} · {g.size} o‘quvchi{occupied.some((l) => l.group_id === g.id) ? " · band" : ""}
                </option>
              ))}
            </CrmSelect>
          </label>
          <label>
            O‘qituvchi <RequiredMark />
            <CrmSelect required value={teacher || ""} onChange={(e) => setTeacher(Number(e.target.value))}>
              <option value="">O‘qituvchini tanlang</option>
              {data.teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                  {occupied.some((l) => l.teacher_id === t.id) ? " · band" : ""}
                </option>
              ))}
            </CrmSelect>
          </label>
          <label>
            Xona <RequiredMark />
            <CrmSelect required value={room} onChange={(e) => setRoom(Number(e.target.value))}>
              {data.rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} · {r.capacity} o‘rin{occupied.some((l) => l.room_id === r.id) ? " · band" : ""}
                </option>
              ))}
            </CrmSelect>
          </label>
          <label>
            Sana <RequiredMark />
            <input type="date" required value={day} onChange={(e) => setDay(e.target.value)} />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Boshlanishi
              <CrmSelect
                value={start}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setStart(next);
                  setEnd(Math.min(1440, next + end - start));
                }}
              >
                {slots.slice(0, -1).map((t) => (
                  <option key={t} value={t}>
                    {clock(t)}
                  </option>
                ))}
              </CrmSelect>
            </label>
            <label>
              Tugashi
              <CrmSelect value={end} onChange={(e) => setEnd(Number(e.target.value))}>
                {slots
                  .filter((t) => t > start)
                  .map((t) => (
                    <option key={t} value={t}>
                      {clock(t)}
                    </option>
                  ))}
              </CrmSelect>
            </label>
          </div>
          {!draft.id && (
            <label>
              <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} /> Haftalik
              takrorlash
            </label>
          )}
          {repeat && (
            <>
              <div className="sb-repeat">
                {days.map((name, i) => {
                  const fixed = !!day && weekday(day) === i;
                  return (
                    <button
                      key={name}
                      type="button"
                      disabled={fixed}
                      aria-pressed={fixed || extra.includes(i + 1)}
                      onClick={() =>
                        setExtra(extra.includes(i + 1) ? extra.filter((d) => d !== i + 1) : [...extra, i + 1])
                      }
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
              <label>
                Haftalar soni
                <input type="number" name="weeks" required min={1} max={16} defaultValue={4} />
              </label>
            </>
          )}
        </fieldset>
        {edit && draft.id && <p className="crm-muted">O‘zgarish faqat tanlangan darsga tegishli.</p>}
        {deleting && <p>Ushbu dars bekor qilinsinmi? Vaqt boshqa guruhlar uchun bo‘shaydi.</p>}
        {(error || (!deleting && conflict)) && (
          <p role="alert" className="crm-error-text">
            {error || conflict}
          </p>
        )}
        {edit && (
          <div className="sb-row">
            {deleting ? (
              <>
                <button
                  type="button"
                  className={buttonClass}
                  disabled={busy}
                  onClick={() => commit({ kind: "cancel", id: draft.id!, version: draft.version! })}
                >
                  Ha, bekor qilish
                </button>
                <button type="button" className={buttonClass} onClick={() => setDeleting(false)}>
                  Ortga
                </button>
              </>
            ) : (
              <>
                <button className={primaryButtonClass} disabled={busy || !!conflict}>
                  Saqlash
                </button>
                {draft.id && (
                  <button type="button" className={buttonClass} disabled={busy} onClick={() => setDeleting(true)}>
                    <Trash2 size={15} />
                    Darsni bekor qilish
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </form>
    </SidePanel>
  );
}
