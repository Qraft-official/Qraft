"use client";

import { useRouter } from "next/navigation";
import { useRef, type PointerEvent, type ReactNode } from "react";

const SWIPE_PX = 48;
/** Gestures starting on links, inputs, canvases, or scrollable math must keep their native behavior. */
const INTERACTIVE_SELECTOR =
  "a,button,input,textarea,select,canvas,math-field,[contenteditable='true'],.katex-display,[data-no-swipe]";

/** Touch-only horizontal swipe: left → next related problem, right → back to a problem page in history. */
export function SwipeProblemNav({ nextHref, children }: { nextHref?: string; children: ReactNode }) {
  const router = useRouter();
  const start = useRef<{ x: number; y: number; id: number } | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch" || !e.isPrimary) return;
    const target = e.target as Element | null;
    if (target?.closest(INTERACTIVE_SELECTOR)) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const from = start.current;
    start.current = null;
    if (!from || from.id !== e.pointerId) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) {
      if (nextHref) router.push(nextHref);
      return;
    }
    try {
      const ref = document.referrer ? new URL(document.referrer) : null;
      if (ref && ref.origin === window.location.origin && ref.pathname.startsWith("/p/")) {
        router.back();
      }
    } catch {
      /* invalid referrer */
    }
  };

  return (
    <div onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (start.current = null)}>
      {children}
    </div>
  );
}