"use client";

import {
  formatAbsoluteDateTime,
  formatRelativeTime,
  millisecondsUntilNextRelativeTimeChange,
} from "@/lib/relative-time";
import { useEffect, useReducer } from "react";

const MAX_TIMEOUT_MS = 2_147_000_000;

export function RelativeTime({ dateTime }: { dateTime: string }) {
  const [revision, rerender] = useReducer((value: number) => value + 1, 0);

  useEffect(() => {
    const delay = millisecondsUntilNextRelativeTimeChange(dateTime);
    if (delay == null) return;
    const timer = window.setTimeout(rerender, Math.min(delay + 25, MAX_TIMEOUT_MS));
    return () => window.clearTimeout(timer);
  }, [dateTime, revision]);

  return (
    <time
      dateTime={dateTime}
      title={formatAbsoluteDateTime(dateTime)}
      suppressHydrationWarning
    >
      {formatRelativeTime(dateTime)}
    </time>
  );
}
