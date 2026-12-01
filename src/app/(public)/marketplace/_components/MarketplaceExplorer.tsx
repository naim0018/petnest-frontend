"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import MarketplaceFilterBar, { MarketplaceFilterState } from "./MarketplaceFilterBar";
import MarketplaceListingCard from "./MarketplaceListingCard";
import { MarketplaceListing, TOP_PRICE_RANGES } from "./marketplaceData";
import { useGetPublicMarketplaceListingsQuery } from "@/store/Api/Marketplace/marketplace.api";
import { cn } from "@/lib/utils";

const CATEGORY_TO_DOMAIN: Record<string, string> = {
  "All Categories": "ALL",
  "Live Pet": "LIVE_PET",
  "Pet Food": "PET_FOOD",
  Accessories: "GEAR_ACCESSORIES",
  "Books & Media": "BOOKS",
  "Medicine & Health": "MEDICINE",
};

export default function MarketplaceExplorer() {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [page, setPage] = useState(1);
  const [sortOption, setSortOption] = useState<"newest" | "price_asc" | "price_desc">("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [topFilters, setTopFilters] = useState<MarketplaceFilterState>({
    petType: "all",
    breed: "all",
    category: "All Categories",
    location: "Dhaka, Bangladesh",
    condition: "All",
    priceIndex: 0,
  });

  const handleFilterChange = (next: MarketplaceFilterState) => {
    setTopFilters(next);
    setPage(1);
  };

  const priceRange = TOP_PRICE_RANGES[topFilters.priceIndex] || TOP_PRICE_RANGES[0];

  const { data, isLoading, isFetching } = useGetPublicMarketplaceListingsQuery({
    domain: CATEGORY_TO_DOMAIN[topFilters.category] || "ALL",
    species: topFilters.petType !== "all" ? topFilters.petType : undefined,
    breed: topFilters.breed !== "all" ? topFilters.breed : undefined,
    location:
      topFilters.location && topFilters.location !== "All Locations"
        ? topFilters.location
        : undefined,
    minPrice: priceRange?.min > 0 ? priceRange.min : undefined,
    maxPrice: priceRange?.max < Infinity ? priceRange.max : undefined,
    sortBy: sortOption,
    page,
    limit: 12,
  });

  const listings = useMemo<MarketplaceListing[]>(() => {
    const items = data?.data?.items || [];
    return items.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      inStock: item.inStock,
      petType: item.species?.slug || "all",
      breed: item.breed?.slug,
      category: item.category,
      price: item.price,
      originalPrice: item.originalPrice,
      isFree: item.price === 0,
      currencySymbol: "৳",
      badge: item.isFeatured ? "Best Seller" : "For Sale",
      badgeVariant: item.isFeatured ? "yellow" : "coral",
      condition: "New",
      listingType: item.price === 0 ? "free" : "for-sale",
      image: item.thumbnailImage,
      thumbnailImage: item.thumbnailImage,
      coverImage: item.coverImage,
      videoUrls: item.videoUrls,
      location: item.location || "Dhaka, Bangladesh",
      timeAgo: item.createdAt
        ? new Date(item.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })
        : "Recently",
      isLivePet: item.domain === "LIVE_PET",
      isCommunityListing: false,
      store: {
        id: "official",
        name: item.storeName || "PetNest Official Direct",
        isVerified: true,
      },
      seller: {
        id: "official",
        name: item.storeName || "PetNest Official Direct",
        avatar: "/CareGuideCard/budgie-faq-mascot.png",
        rating: 4.9,
        reviewCount: 12,
        isStore: true,
      },
    }));
  }, [data]);

  const meta = data?.data?.meta;
  const totalCount = meta?.total ?? listings.length;

  const hasActiveFilters =
    topFilters.petType !== "all" ||
    topFilters.breed !== "all" ||
    topFilters.category !== "All Categories" ||
    topFilters.priceIndex !== 0;

  const handleClearAll = () => {
    setTopFilters({
      petType: "all",
      breed: "all",
      category: "All Categories",
      location: "Dhaka, Bangladesh",
      condition: "All",
      priceIndex: 0,
    });
    setPage(1);
  };

  return (
    <div className="space-y-6 font-quicksand">
      {/* Top Filter Bar */}
      <MarketplaceFilterBar
        filters={topFilters}
        onChange={handleFilterChange}
        sortOption={sortOption}
        onSortChange={(nextSort) => {
          setSortOption(nextSort);
          setPage(1);
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Active Filter Chips */}
      <div
        ref={gridRef}
        className="flex flex-wrap items-center justify-between gap-3 pt-1"
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-ink">
            {totalCount} {totalCount === 1 ? "listing" : "listings"} found
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-coral/10 text-coral font-bold hover:bg-coral/20 cursor-pointer"
            >
              <X className="size-3" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Listings Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-96 rounded-xl border border-border-peach bg-card animate-pulse"
            />
          ))}
        </div>
      ) : listings.length > 0 ? (
        <div className={cn("space-y-6", isFetching && "opacity-70 transition-opacity")}>
          <div
            className={cn(
              "grid gap-5",
              viewMode === "grid"
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                : "grid-cols-1 xl:grid-cols-2"
            )}
          >
            {listings.map((item) => (
              <MarketplaceListingCard
                key={item.id}
                item={item}
                viewMode={viewMode}
                onAddToCart={() => toast.success(`Added "${item.title}" to cart`)}
                onBuyNow={() => toast.info(`Proceeding to checkout for "${item.title}"`)}
              />
            ))}
          </div>

          {/* Server-Side Pagination (Prev / Page Numbers / Next) */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={!meta.hasPrevPage || isFetching}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-border-peach bg-card text-xs font-bold text-ink hover:border-coral hover:text-coral disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="size-4" />
                Prev
              </button>

              {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((pNum) => (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={cn(
                    "size-9 rounded-xl text-xs font-bold transition-all cursor-pointer",
                    pNum === meta.page
                      ? "bg-coral text-white shadow-xs"
                      : "bg-card border border-border-peach text-ink hover:border-coral"
                  )}
                >
                  {pNum}
                </button>
              ))}

              <button
                type="button"
                disabled={!meta.hasNextPage || isFetching}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-border-peach bg-card text-xs font-bold text-ink hover:border-coral hover:text-coral disabled:opacity-40 cursor-pointer"
              >
                {isFetching ? <Loader2 className="size-3.5 animate-spin" /> : null}
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-16 px-6 rounded-2xl border border-dashed border-border-peach bg-surface-muted/40 space-y-3">
          <p className="text-base font-bold text-ink">No marketplace listings found</p>
          <p className="text-xs text-ink-muted">
            Try adjusting your species, breed, category, or price filters.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearAll}
              className="mt-2 px-4 py-2 rounded-xl bg-coral text-white text-xs font-bold cursor-pointer"
            >
              Reset All Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
