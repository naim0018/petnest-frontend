"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { useAppSelector } from "@/hooks/useRedux";
import { useGetMeQuery } from "@/store/Api/User/user.api";
import {
  useFindAllPublicGuidesQuery,
  useToggleBookmarkMutation,
} from "@/store/Api/Guides/guides.api";
import {
  DashboardHeroBanner,
  QuickStatsCards,
  ActivityOverviewCard,
  RecentGuidesSection,
} from "./_components";
import type { RecentGuideItem } from "./_components/RecentGuidesSection";

export default function UserDashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const { data: meResponse } = useGetMeQuery(undefined, { skip: !user });
  const { data: publicGuidesResponse } = useFindAllPublicGuidesQuery({
    page: 1,
    limit: 3,
  });
  const [toggleBookmark] = useToggleBookmarkMutation();

  const [bookmarkedMap, setBookmarkedMap] = useState<Record<string, boolean>>({});

  const me = meResponse?.data;
  const displayName =
    me?.name || user?.name || user?.email?.split("@")[0] || "Naim";

  const recentGuides: RecentGuideItem[] | undefined =
    publicGuidesResponse?.data?.items?.slice(0, 3).map((g) => ({
      id: g.id,
      title: g.title,
      category: `${g.category?.name || "Care Guide"} • ${g.species?.name || "General"}`,
      date: new Date(g.publishedAt || Date.now()).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      slug: g.slug,
      image: g.coverImage || "/CareGuide/categories/dog.png",
    }));

  const handleToggleBookmark = async (id: string, title: string) => {
    setBookmarkedMap((prev) => {
      const next = !prev[id];
      toast.success(
        next
          ? `Saved "${title}" to your bookmarks`
          : `Removed "${title}" from bookmarks`
      );
      return { ...prev, [id]: next };
    });
    try {
      await toggleBookmark(id).unwrap();
    } catch {
      // Ignore if unauthenticated or fallback item
    }
  };

  return (
    <div className="w-full space-y-5 font-quicksand">
      {/* ROW 1: Hero Banner (8 cols) + 3 Quick Stats (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <DashboardHeroBanner displayName={displayName} />
        <QuickStatsCards savedGuidesCount={12} favoritesCount={8} petsCount={3} />
      </div>

      {/* ROW 2: Activity Overview */}
      <ActivityOverviewCard />

      {/* ROW 3: Recent Guides */}
      <RecentGuidesSection
        guides={recentGuides}
        bookmarkedMap={bookmarkedMap}
        onToggleBookmark={handleToggleBookmark}
      />
    </div>
  );
}
