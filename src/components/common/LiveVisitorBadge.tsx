"use client";

import React, { useEffect } from "react";
import {
  useGetLiveVisitorsQuery,
  usePingVisitorMutation,
} from "@/store/Api/Analytics/analytics.api";

export default function LiveVisitorBadge() {
  const [pingVisitor] = usePingVisitorMutation();
  const { data } = useGetLiveVisitorsQuery(undefined, {
    pollingInterval: 60000,
  });

  useEffect(() => {
    pingVisitor();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        pingVisitor();
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [pingVisitor]);

  const count = data?.liveVisitors ?? 1;

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
      <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
      <span>{count} online</span>
    </span>
  );
}
