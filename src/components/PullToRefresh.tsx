"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const START_PX = 12;
const TRIGGER_PX = 70;
const MAX_PX = 110;
const RESISTANCE = 0.5;

/**
 * Touch pull-to-refresh for page-top lists. Fires only when the window is
 * scrolled to the very top and the gesture is clearly vertical, so native
 * scrolling, links, and horizontal swipes keep their behavior.
 */
export function PullToRefresh({
  onRefresh,
  disabled,
  children,
}: {
  onRefresh: () => void | Promise<void>;
  disabled?: boolean;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const pullRef = useRef(0);
  const stateRef = useRef({ disabled, refreshing, onRefresh });
  useEffect(() => {
    stateRef.current = { disabled, refreshing, onRefresh };
  }, [disabled, refreshing, onRefresh]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let startY: number | null = null;
    let startX = 0;
    let pulling = false;

    const setPullBoth = (value: number) => {
      pullRef.current = value;
      setPull(value);
    };

    const onStart = (e: TouchEvent) => {
      if (stateRef.current.disabled || stateRef.current.refreshing) return;
      if (window.scrollY > 0 || e.touches.length !== 1) return;
      const target = e.target as Element | null;
      if (target?.closest("input,textarea,select,[contenteditable='true']")) return;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      pulling = false;
    };

    const onMove = (e: TouchEvent) => {
      if (startY == null) return;
      if (stateRef.current.disabled || stateRef.current.refreshing) {
        startY = null;
        pulling = false;
        return;
      }
      const dy = e.touches[0].clientY - startY;
      const dx = e.touches[0].clientX - startX;
      if (!pulling) {
        if (dy <= 0 || Math.abs(dx) > dy) {
          startY = null;
          return;
        }
        if (dy > START_PX && window.scrollY === 0) pulling = true;
        else return;
      }
      if (window.scrollY > 0) {
        startY = null;
        pulling = false;
        setPullBoth(0);
        return;
      }
      if (e.cancelable) e.preventDefault();
      setPullBoth(Math.min(MAX_PX, dy * RESISTANCE));
    };

    const onEnd = () => {
      const triggered = pulling && pullRef.current >= TRIGGER_PX * RESISTANCE;
      startY = null;
      pulling = false;
      if (!triggered) {
        setPullBoth(0);
        return;
      }
      setRefreshing(true);
      stateRef.current.refreshing = true;
      setPullBoth(44);
      void Promise.resolve()
        .then(() => stateRef.current.onRefresh())
        .catch(() => undefined)
        .finally(() => {
          setRefreshing(false);
          stateRef.current.refreshing = false;
          setPullBoth(0);
        });
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  const ready = pull >= TRIGGER_PX * RESISTANCE;
  const label = refreshing ? "更新中…" : ready ? "離して更新" : "下に引いて更新";

  return (
    <div ref={containerRef} className="relative">
      <div
        className="pointer-events-none flex items-center justify-center overflow-hidden text-xs font-bold text-muted transition-[height] duration-150"
        style={{ height: pull > 0 ? `${pull}px` : 0 }}
        aria-live="polite"
      >
        {pull > 0 ? (
          <span className="flex items-center gap-2">
            <span
              className={`h-4 w-4 rounded-full border-2 border-gray-600 border-t-aha ${refreshing ? "animate-spin" : ""}`}
              aria-hidden
            />
            {label}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}