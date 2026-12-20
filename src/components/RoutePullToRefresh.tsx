"use client";

import { PullToRefresh } from "@/components/PullToRefresh";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

/** Pull-to-refresh for server-rendered lists: re-runs the route's server render. */
export function RoutePullToRefresh({ children }: { children: ReactNode }) {
  const router = useRouter();
  return <PullToRefresh onRefresh={() => router.refresh()}>{children}</PullToRefresh>;
}