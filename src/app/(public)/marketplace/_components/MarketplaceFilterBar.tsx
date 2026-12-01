"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Layers,
  MapPin,
  Tag,
  PawPrint,
  Utensils,
  Package,
  BookOpen,
  Pill,
  ArrowUpDown,
  LayoutGrid,
  List,
} from "lucide-react";
import FormSelect, { FormSelectOption } from "@/components/common/FormSelect";
import { cn } from "@/lib/utils";
import {
  useFindAllSpeciesQuery,
  useFindBreedsBySpeciesQuery,
} from "@/store/Api/Pets/pets.api";
import { TOP_LOCATIONS, TOP_PRICE_RANGES } from "./marketplaceData";

export interface MarketplaceFilterState {
  petType: string;
  breed: string;
  category: string;
  location: string;
  condition: string;
  priceIndex: number;
}

export interface MarketplaceFilterBarProps {
  filters: MarketplaceFilterState;
  onChange: (filters: MarketplaceFilterState) => void;
  sortOption?: "newest" | "price_asc" | "price_desc";
  onSortChange?: (sort: "newest" | "price_asc" | "price_desc") => void;
  viewMode?: "grid" | "list";
  onViewModeChange?: (mode: "grid" | "list") => void;
}

const SORT_OPTIONS: FormSelectOption[] = [
  { value: "newest", label: "Newest First", icon: <ArrowUpDown className="size-3.5 text-coral" /> },
  { value: "price_asc", label: "Price: Low to High", icon: <ArrowUpDown className="size-3.5 text-coral" /> },
  { value: "price_desc", label: "Price: High to Low", icon: <ArrowUpDown className="size-3.5 text-coral" /> },
];

const ADMIN_CATEGORIES: FormSelectOption[] = [
  { value: "All Categories", label: "All Categories", icon: <Layers className="size-4 text-coral" /> },
  { value: "Live Pet", label: "Live Pet", icon: <PawPrint className="size-4 text-coral" /> },
  { value: "Pet Food", label: "Pet Food", icon: <Utensils className="size-4 text-coral" /> },
  { value: "Accessories", label: "Accessories", icon: <Package className="size-4 text-coral" /> },
  { value: "Books & Media", label: "Books & Media", icon: <BookOpen className="size-4 text-coral" /> },
  { value: "Medicine & Health", label: "Medicine & Health", icon: <Pill className="size-4 text-coral" /> },
];

function detectAutoLocation(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz.toLowerCase().includes("dhaka") || tz.toLowerCase().includes("asia/dacca")) {
      return "Dhaka, Bangladesh";
    }
  } catch {
    // Fallback below
  }
  return "Dhaka, Bangladesh";
}

export default function MarketplaceFilterBar({
  filters,
  onChange,
  sortOption = "newest",
  onSortChange,
  viewMode = "grid",
  onViewModeChange,
}: MarketplaceFilterBarProps) {
  const [speciesPage, setSpeciesPage] = useState(1);
  const [breedPage, setBreedPage] = useState(1);

  // Auto-detect location on mount if not already chosen
  useEffect(() => {
    if (!filters.location || filters.location === "All Locations") {
      const detected = detectAutoLocation();
      if (detected !== filters.location) {
        onChange({ ...filters, location: detected });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real Species & Breeds with 5-per-page pagination
  const { data: speciesData } = useFindAllSpeciesQuery({ page: speciesPage, limit: 5 });
  const speciesList = speciesData?.data?.items || [];

  const activeSpecies = filters.petType && filters.petType !== "all" ? filters.petType : "";
  const { data: breedsData } = useFindBreedsBySpeciesQuery(
    { speciesIdOrSlug: activeSpecies, query: { page: breedPage, limit: 5 } },
    { skip: !activeSpecies }
  );
  const breedsList = breedsData?.data?.items || [];

  const speciesOptions = useMemo<FormSelectOption[]>(() => {
    const mapped: FormSelectOption[] = speciesList.map((s) => ({
      value: s.slug || s.id,
      label: s.name,
      icon: s.image ? (
        <img
          src={s.image}
          alt={s.name}
          className="size-5 rounded-full object-cover shrink-0"
        />
      ) : undefined,
    }));
    return [{ value: "all", label: "All Species" }, ...mapped];
  }, [speciesList]);

  const breedOptions = useMemo<FormSelectOption[]>(() => {
    const mapped: FormSelectOption[] = breedsList.map((b) => ({
      value: b.slug || b.id,
      label: b.name,
      icon: b.image ? (
        <img
          src={b.image}
          alt={b.name}
          className="size-5 rounded-full object-cover shrink-0"
        />
      ) : undefined,
    }));
    return [{ value: "all", label: "All Breeds" }, ...mapped];
  }, [breedsList]);

  const locationOptions = useMemo<FormSelectOption[]>(() => {
    const base = TOP_LOCATIONS.includes("Dhaka, Bangladesh")
      ? TOP_LOCATIONS
      : ["Dhaka, Bangladesh", ...TOP_LOCATIONS];
    return base.map((loc) => ({
      value: loc,
      label: loc,
      icon: <MapPin className="size-3.5 text-coral shrink-0" />,
    }));
  }, []);

  const priceOptions = useMemo<FormSelectOption[]>(
    () =>
      TOP_PRICE_RANGES.map((range, idx) => ({
        value: String(idx),
        label: range.label,
        icon: <Tag className="size-3.5 text-coral shrink-0" />,
      })),
    []
  );

  return (
    <div className="w-full rounded-2xl border border-border-peach bg-card p-4 shadow-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        {/* 1. Species */}
        <div className="lg:col-span-2">
          <FormSelect
            label="Species"
            placeholder="All Species"
            options={speciesOptions}
            value={filters.petType || "all"}
            onChange={(val) => {
              setBreedPage(1);
              onChange({ ...filters, petType: val, breed: "all" });
            }}
            searchable
            pagination={{
              page: speciesPage,
              totalPages: speciesData?.data?.meta?.totalPages || 1,
              onPageChange: setSpeciesPage,
            }}
          />
        </div>

        {/* 2. Breed */}
        <div className="lg:col-span-2">
          <FormSelect
            label="Breed"
            placeholder={activeSpecies ? "All Breeds" : "Select species"}
            options={breedOptions}
            value={filters.breed || "all"}
            onChange={(val) => onChange({ ...filters, breed: val })}
            searchable
            disabled={!activeSpecies}
            pagination={{
              page: breedPage,
              totalPages: breedsData?.data?.meta?.totalPages || 1,
              onPageChange: setBreedPage,
            }}
          />
        </div>

        {/* 3. Category (from Admin Create Listing) */}
        <div className="lg:col-span-2">
          <FormSelect
            label="Category"
            placeholder="All Categories"
            options={ADMIN_CATEGORIES}
            value={filters.category || "All Categories"}
            onChange={(val) => onChange({ ...filters, category: val })}
          />
        </div>

        {/* 4. Location (Auto-detected, user changeable anytime) */}
        <div className="lg:col-span-2">
          <FormSelect
            label="Location"
            placeholder="Auto Location"
            options={locationOptions}
            value={filters.location || "Dhaka, Bangladesh"}
            onChange={(val) => onChange({ ...filters, location: val })}
            searchable
          />
        </div>

        {/* 5. Price */}
        <div className="lg:col-span-2">
          <FormSelect
            label="Price"
            placeholder="Any"
            options={priceOptions}
            value={String(filters.priceIndex ?? 0)}
            onChange={(val) => onChange({ ...filters, priceIndex: Number(val) || 0 })}
          />
        </div>

        {/* 6. Sort & Grid/List View Toggle */}
        <div className="lg:col-span-2 flex items-end gap-2">
          <div className="flex-1 min-w-0">
            <FormSelect
              label="Sort"
              placeholder="Newest First"
              options={SORT_OPTIONS}
              value={sortOption}
              onChange={(val) =>
                onSortChange?.(val as "newest" | "price_asc" | "price_desc")
              }
            />
          </div>
          <div className="inline-flex items-center p-1 rounded-xl border border-border-peach bg-surface-soft h-11 shrink-0">
            <button
              type="button"
              onClick={() => onViewModeChange?.("grid")}
              className={cn(
                "p-2 rounded-lg transition-colors cursor-pointer",
                viewMode === "grid"
                  ? "bg-coral text-white"
                  : "text-ink-muted hover:text-ink"
              )}
              title="Grid view"
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange?.("list")}
              className={cn(
                "p-2 rounded-lg transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-coral text-white"
                  : "text-ink-muted hover:text-ink"
              )}
              title="List view"
            >
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
