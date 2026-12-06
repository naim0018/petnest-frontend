"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Bookmark,
  Heart,
  MessageSquare,
  Clock,
  ArrowRight,
} from "lucide-react";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import StatsCard from "@/components/common/StatsCard";
import { useGetMyActivityQuery } from "@/store/Api/User/user.api";

function formatRelativeTime(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const TYPE_META = {
  BOOKMARK: {
    icon: Bookmark,
    badgeClass: "bg-[#FEE6E6] text-[#E11D48] dark:bg-rose-950/40 dark:text-rose-300",
  },
  LIKE: {
    icon: Heart,
    badgeClass: "bg-[#FFEAE7] text-[#F43F5E] dark:bg-rose-950/40 dark:text-rose-300",
  },
  COMMENT: {
    icon: MessageSquare,
    badgeClass: "bg-[#E3EFFD] text-[#0284C7] dark:bg-sky-950/40 dark:text-sky-300",
  },
};

export default function UserActivityPage() {
  const { data: activityRes, isLoading } = useGetMyActivityQuery();
  const stats = activityRes?.data?.stats;
  const items = activityRes?.data?.items || [];

  return (
    <div className="w-full space-y-6 font-quicksand">
      {/* Activity Stats */}
      <AnimatedContainer delay={0.05}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Interactions"
            value={isLoading ? "..." : String(stats?.totalInteractions ?? 0)}
            icon={<BookOpen className="size-4" />}
          />
          <StatsCard
            title="Bookmarks"
            value={isLoading ? "..." : String(stats?.bookmarksCount ?? 0)}
            icon={<Bookmark className="size-4" />}
          />
          <StatsCard
            title="Likes Given"
            value={isLoading ? "..." : String(stats?.likesCount ?? 0)}
            icon={<Heart className="size-4" />}
          />
          <StatsCard
            title="Comments"
            value={isLoading ? "..." : String(stats?.commentsCount ?? 0)}
            icon={<MessageSquare className="size-4" />}
          />
        </div>
      </AnimatedContainer>

      {/* Activity Timeline */}
      <AnimatedContainer
        delay={0.1}
        className="rounded-lg border border-border-peach bg-card p-5 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-border-peach pb-3">
          <h2 className="text-base font-bold text-ink">Recent Activity</h2>
          <span className="text-xs font-semibold text-ink-muted">
            Latest interactions
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 rounded-md bg-surface-muted/50 animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Clock className="size-8 text-ink-muted/50 mx-auto" />
            <p className="text-sm font-bold text-ink">No recent activity yet</p>
            <p className="text-xs text-ink-muted">
              Bookmark, like, or comment on pet care guides to see your activity here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const meta = TYPE_META[item.type] || TYPE_META.BOOKMARK;
              const Icon = meta.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className="flex items-center justify-between gap-4 p-3.5 rounded-md border border-border-peach/70 bg-surface-muted/30 hover:bg-surface-muted/70 transition-colors group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`size-9 rounded-md flex items-center justify-center shrink-0 ${meta.badgeClass}`}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-ink group-hover:text-coral transition-colors truncate">
                        {item.target}
                      </p>
                      <p className="text-[11px] font-medium text-ink-muted truncate mt-0.5">
                        {item.action}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 text-[11px] font-medium text-ink-muted">
                    <Clock className="size-3" />
                    <span>{formatRelativeTime(item.createdAt)}</span>
                    <ArrowRight className="size-3.5 text-ink-muted group-hover:text-coral transition-colors" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </AnimatedContainer>
    </div>
  );
}
