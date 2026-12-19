import { useState, type CSSProperties, type DragEvent } from "react";
import { Clock3, Plus, UserRound, Users } from "lucide-react";
import type { Draft, Lesson, Room, Week } from "../types";
import { clock } from "../time";

type Props = {
  data: Week;
  rooms: Room[];
  lessons: Lesson[];
  day: string;
  now: number | null;
  zoom: boolean;
  edit: boolean;
  canPlan: boolean;
  open: (draft: Draft) => void;
  filters: { teacher: number; group: number; free: number; duration: number };
  search: string;
};

export function Timeline({ data, rooms, lessons, day, now, zoom, edit, canPlan, open, filters, search }: Props) {
  const [drag, setDrag] = useState<{ lesson: Lesson; offset: number } | null>(null);
  const [target, setTarget] = useState<{ room: number; start: number } | null>(null);
  const start = Math.min(
    480,
    ...lessons.map((l) => Math.floor(l.start / 60) * 60),
    filters.free < 0 ? 480 : Math.floor(filters.free / 60) * 60,
  );
  const end = Math.max(
    1200,
    ...lessons.map((l) => Math.ceil(l.end / 60) * 60),
    Math.ceil((filters.free + filters.duration) / 60) * 60,
  );
  const span = end - start;
  const width = (minutes: number) => (100 * minutes) / span + "%";
  const left = (time: number) => width(time - start);
  const hours = Array.from({ length: span / 60 }, (_, i) => start + i * 60);
  const line = now !== null && now >= start && now < end ? left(now) : null;
  function position(event: DragEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const min = ((event.clientX - rect.left) / rect.width) * span - (drag?.offset ?? 0);
    return start + 15 * Math.round(min / 15);
  }
  function clear() {
    setDrag(null);
    setTarget(null);
  }
  return (
    <div className="sb-scroll" role="region" aria-label="Xonalar va darslar" tabIndex={0}>
      <div
        className="sb-matrix"
        style={{ "--hour": (zoom ? 184 : 94) + "px", "--span": hours.length } as CSSProperties}
      >
        <div className="sb-lane sb-head">
          <div className="sb-room">
            <Clock3 size={15} /> Xona / Vaqt
          </div>
          <div className="sb-track">
            {hours.map((h) => (
              <div key={h} className="sb-hour" style={{ width: width(60) }}>
                {clock(h)}
                {zoom && <span>{clock(h + 30)}</span>}
              </div>
            ))}
            {line && (
              <b className="sb-time" style={{ left: line }}>
                {clock(now!)}
              </b>
            )}
          </div>
        </div>
        {rooms.map((room) => {
          const entries = lessons.filter((l) => l.room_id === room.id);
          const duration = drag ? drag.lesson.end - drag.lesson.start : filters.duration;
          const preview = target?.room === room.id ? target.start : null;
          const occupied = (at: number, length: number) =>
            entries.some((l) => l.id !== drag?.lesson.id && l.start < at + length && l.end > at);
          const invalid =
            preview !== null && (preview < start || preview + duration > 1440 || occupied(preview, duration));
          return (
            <div className="sb-lane" key={room.id}>
              <div className="sb-room" title={room.equipment ?? ""}>
                <strong>{room.name}</strong>
                <small>
                  <Users size={13} />
                  {room.capacity} o‘rin
                </small>
                <small>{room.equipment || entries.length + " dars"}</small>
              </div>
              <div
                className="sb-track"
                onDragOver={(event) => {
                  if (!drag) return;
                  event.preventDefault();
                  const at = position(event);
                  if (preview !== at) setTarget({ room: room.id, start: at });
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (!drag) return;
                  const at = position(event);
                  if (at >= start && at + duration <= 1440 && !occupied(at, duration))
                    open({ ...drag.lesson, room_id: room.id, start: at, end: at + duration });
                  clear();
                }}
              >
                {hours
                  .flatMap((h) => [h, h + 30])
                  .map((at) => {
                    const busy = entries.some((l) => l.start < at + 30 && l.end > at);
                    const until = Math.min(
                      at + duration,
                      ...entries.filter((l) => l.start > at).map((l) => l.start),
                      1440,
                    );
                    return (
                      <button
                        key={at}
                        className="sb-cell"
                        style={{ width: width(30) }}
                        disabled={busy || !canPlan}
                        title={!busy && canPlan ? room.name + " · " + clock(at) + " – " + clock(until) : undefined}
                        aria-label={room.name + " · " + clock(at) + (busy ? " band" : " bo‘sh")}
                        onClick={() =>
                          open({
                            day,
                            room_id: room.id,
                            start: at,
                            end: until,
                            teacher_id: filters.teacher || undefined,
                            group_id: filters.group || undefined,
                          })
                        }
                      >
                        {!busy && canPlan && <Plus size={15} />}
                      </button>
                    );
                  })}
                {filters.free >= 0 && (
                  <div className="sb-free" style={{ left: left(filters.free), width: width(filters.duration) }} />
                )}
                {entries.map((lesson) => {
                  const group = data.groups.find((g) => g.id === lesson.group_id);
                  const teacher = data.teachers.find((t) => t.id === lesson.teacher_id);
                  const duration = lesson.end - lesson.start;
                  const title = [
                    group?.name,
                    lesson.subject,
                    teacher?.name || "O‘qituvchini tanlang",
                    clock(lesson.start) + "–" + clock(lesson.end),
                  ].join(" · ");
                  const dim =
                    (filters.teacher && filters.teacher !== lesson.teacher_id) ||
                    (filters.group && filters.group !== lesson.group_id) ||
                    (search &&
                      ![room.name, room.equipment, title].join(" ").toLowerCase().includes(search.toLowerCase()));
                  return (
                    <button
                      key={lesson.id}
                      className="sb-card"
                      title={title}
                      aria-label={title}
                      data-color={(lesson.teacher_id ?? 0) % 6}
                      data-dim={!!dim}
                      data-live={now !== null && lesson.start <= now && lesson.end > now}
                      style={{ left: left(lesson.start), width: width(duration) }}
                      onClick={() => open(lesson)}
                      draggable={edit}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", String(lesson.id));
                        const box = e.currentTarget.getBoundingClientRect();
                        setDrag({ lesson, offset: ((e.clientX - box.left) / box.width) * duration });
                      }}
                      onDragEnd={clear}
                    >
                      <strong>
                        {group?.name}
                        <small>
                          {group?.size}/{room.capacity}
                        </small>
                      </strong>
                      <span>{lesson.subject}</span>
                      <span>
                        <UserRound size={12} />
                        {teacher?.name ?? "Tanlanmagan"}
                      </span>
                      <time>
                        {clock(lesson.start)} – {clock(lesson.end)}
                      </time>
                    </button>
                  );
                })}
                {line && <div className="sb-now" style={{ left: line }} />}
                {preview !== null && (
                  <div
                    className="sb-preview"
                    data-invalid={invalid}
                    style={{ left: left(Math.max(start, preview)), width: width(duration) }}
                  >
                    {invalid ? "Band" : clock(preview)}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
