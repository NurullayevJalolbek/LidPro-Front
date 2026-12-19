import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

export function useStageDrag(reorder: (from: string, to: string) => void, disabled: boolean) {
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), [disabled]);

  return (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled || !event.isPrimary || event.button !== 0 || cancel.current) return;
    const grip = event.currentTarget;
    const column = grip.closest<HTMLElement>(".crm-lead-column");
    const board = column?.parentElement;
    if (!column || !board) return;
    const items = Array.from(board.querySelectorAll<HTMLElement>(".crm-lead-column"));
    const start = items.indexOf(column);
    if (start < 1 || items.length < 3) return;
    event.preventDefault();
    const { pointerId, clientX: origin } = event;
    const scroll = board.scrollLeft;
    const bounds = board.getBoundingClientRect();
    const step = items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
    let x = origin, end = start, frame = 0;
    grip.setPointerCapture(pointerId);

    function paint() {
      const dx = x - origin + board!.scrollLeft - scroll;
      const next = Math.max(1, Math.min(items.length - 1, start + Math.round(dx / step)));
      column!.style.transform = "translate3d(" + dx + "px,0,0)";
      if (end === next) return;
      end = next;
      items.forEach((item, i) => {
        if (i === start) return;
        const shift = i > start && i <= end ? -step : i < start && i >= end ? step : 0;
        item.style.transform = shift ? "translateX(" + shift + "px)" : "";
      });
    }
    const tick = () => {
      const edge = Math.max(0, x - bounds.right + 48) - Math.max(0, bounds.left + 48 - x);
      if (edge) board.scrollLeft += Math.max(-14, Math.min(14, edge / 4));
      paint();
      frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      x = e.clientX;
      if (!frame && Math.abs(x - origin) > 3) {
        board.classList.add("is-sorting");
        column.classList.add("is-lifted");
        tick();
      }
    };
    const cleanup = () => {
      cancelAnimationFrame(frame);
      cancel.current = null;
      grip.removeEventListener("pointermove", move);
      grip.removeEventListener("pointerup", finish);
      grip.removeEventListener("lostpointercapture", cleanup);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("blur", cleanup);
      if (grip.hasPointerCapture(pointerId)) grip.releasePointerCapture(pointerId);
      board.classList.remove("is-sorting");
      column.classList.remove("is-lifted");
      items.forEach(item => { item.style.transform = ""; });
    };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") cleanup(); };
    const finish = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      x = e.clientX;
      paint();
      cleanup();
      if (start !== end) reorder(column.dataset.stage!, items[end].dataset.stage!);
    };
    cancel.current = cleanup;
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", finish);
    grip.addEventListener("lostpointercapture", cleanup);
    window.addEventListener("keydown", escape);
    window.addEventListener("blur", cleanup);
  };
}
