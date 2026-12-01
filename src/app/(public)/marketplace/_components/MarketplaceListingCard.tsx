"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  MapPin,
  Heart,
  Clock,
  Store,
  ShoppingBag,
  Zap,
  MessageCircle,
  BadgeCheck,
  Check,
  CheckCircle2,
  ShieldCheck,
  Leaf,
  Tag,
  ArrowRight,
} from "lucide-react";
import { MarketplaceListing } from "./marketplaceData";
import { cn } from "@/lib/utils";
import PrimaryButton from "@/components/common/PrimaryButton";
import Avatar from "@/components/common/Avatar";
import { Badge } from "@/components/ui/badge";

interface MarketplaceListingCardProps {
  item: MarketplaceListing;
  viewMode?: "grid" | "list";
  onAddToCart?: (id: string) => void;
  onBuyNow?: (id: string) => void;
  onContactSeller?: (id: string) => void;
  onWishlistToggle?: (id: string) => void;
}

export default function MarketplaceListingCard({
  item,
  viewMode = "grid",
  onAddToCart,
  onBuyNow,
  onContactSeller,
  onWishlistToggle,
}: MarketplaceListingCardProps) {
  const router = useRouter();
  const [isLiked, setIsLiked] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
    onWishlistToggle?.(item.id);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAddedToCart(true);
    onAddToCart?.(item.id);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onBuyNow?.(item.id);
  };

  const handleContact = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onContactSeller?.(item.id);
  };

  // Badge background & text styling based on skill tokens & design system
  const getBadgeVariant = () => {
    switch (item.badgeVariant) {
      case "yellow":
        return "warning";
      case "green":
        return "success";
      case "sky":
        return "info";
      case "coral":
      default:
        return "destructive";
    }
  };

  const discountPct =
    item.originalPrice && item.price && item.originalPrice > item.price
      ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
      : 0;

  if (viewMode === "list") {
    return (
      <article
        onClick={() => router.push(`/marketplace/${item.id}`)}
        className="group bg-card border border-border-peach dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:border-coral/50 transition-all duration-200 flex flex-col md:flex-row items-stretch gap-5 font-quicksand cursor-pointer"
      >
        {/* Left Image (1:1 square for 2-column list view) */}
        <Link
          href={`/marketplace/${item.id}`}
          className="relative w-full sm:w-56 md:w-60 aspect-square shrink-0 rounded-xl overflow-hidden bg-surface-muted block"
        >
          <Image
            src={item.thumbnailImage || item.coverImage || item.image}
            alt={item.title}
            fill
            className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 240px"
          />
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Add to wishlist"
            className="absolute top-3 right-3 size-8 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center cursor-pointer"
          >
            <Heart
              className={cn(
                "size-4",
                isLiked ? "fill-coral text-coral" : "text-coral"
              )}
            />
          </button>
        </Link>

        {/* Middle Info */}
        <div className="flex-1 min-w-0 flex flex-col justify-center space-y-2.5">
          <Link href={`/marketplace/${item.id}`} className="block">
            <h3 className="text-lg sm:text-xl font-extrabold text-ink hover:text-coral transition-colors line-clamp-1">
              {item.title}
            </h3>
          </Link>

          <p className="text-xs sm:text-sm text-ink-muted line-clamp-2 leading-relaxed">
            {item.description || "Verified PetNest marketplace listing with quality assurance."}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 text-xs text-ink-muted font-semibold">
            <span className="inline-flex items-center gap-1 text-ink font-bold">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span>{item.seller.rating}</span>
              <span className="text-ink-muted font-normal">
                ({item.seller.reviewCount} reviews)
              </span>
            </span>
            <span className="text-ink-faint">|</span>
            <span className="inline-flex items-center gap-1">
              <BadgeCheck className="size-3.5 text-sky-500" />
              <span>{item.store ? item.store.name : item.seller.name}</span>
            </span>
            {item.timeAgo && (
              <>
                <span className="text-ink-faint">|</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" />
                  <span>{item.timeAgo}</span>
                </span>
              </>
            )}
          </div>

          {/* Real API Badges: For Sale, In Stock, Category */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {item.badge && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-coral/10 text-coral text-xs font-bold">
                <Tag className="size-3.5" />
                <span>{item.badge}</span>
              </span>
            )}
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold",
                item.inStock === false
                  ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300"
                  : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
              )}
            >
              <CheckCircle2 className="size-3.5" />
              <span>{item.inStock === false ? "Out of Stock" : "In Stock"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 text-xs font-bold">
              <Store className="size-3.5" />
              <span>{item.category}</span>
            </span>
          </div>
        </div>

        {/* Right Price & CTA */}
        <div className="md:w-56 shrink-0 md:border-l md:border-border-peach/60 md:pl-5 flex flex-col justify-center space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            {item.isFree ? (
              <span className="text-2xl font-extrabold text-emerald-600">Free</span>
            ) : (
              <>
                <span className="text-2xl font-extrabold text-coral">
                  {item.currencySymbol || "৳"}
                  {item.price.toLocaleString()}
                </span>
                {item.originalPrice && (
                  <span className="text-sm text-ink-faint line-through font-semibold">
                    {item.currencySymbol || "৳"}
                    {item.originalPrice.toLocaleString()}
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-500 text-xs font-extrabold">
                    {discountPct}% OFF
                  </span>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
            <MapPin className="size-3.5 text-coral shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>

          <Link
            href={`/marketplace/${item.id}`}
            className="w-full h-11 px-4 rounded-full bg-coral hover:bg-coral-dark text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all"
          >
            <ShoppingBag className="size-4" />
            <span>View Details</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => router.push(`/marketplace/${item.id}`)}
      className="group bg-card border border-border-peach dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs hover:shadow-md hover:border-coral/50 transition-all duration-200 flex flex-col justify-between cursor-pointer"
    >
      <div>
        {/* 1. PRODUCT / PET IMAGE CONTAINER */}
        <div className="relative aspect-4/3 w-full bg-surface-muted overflow-hidden">
          <Image
            src={item.thumbnailImage || item.coverImage || item.image}
            alt={item.title}
            fill
            className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
          />

          {/* Top Left Badge (For Sale / Rehoming / Like New / Free) + Discount % */}
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
            {item.badge && (
              <Badge
                variant={getBadgeVariant() as any}
                className="text-xs px-2.5 py-0.5 font-bold font-quicksand shadow-xs"
              >
                {item.badge}
              </Badge>
            )}
            {item.originalPrice && item.price && item.originalPrice > item.price && (
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-rose-500 text-white shadow-xs font-quicksand">
                -{Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}%
              </span>
            )}
          </div>

          {/* Bottom Left Stock Status */}
          <span className="absolute bottom-2.5 left-2.5 text-xs font-bold px-2.5 py-0.5 rounded-md shadow-xs font-quicksand backdrop-blur-xs bg-emerald-600/90 text-white">
            In Stock
          </span>

          {/* Top Right Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Save listing to wishlist"
            className="absolute top-2.5 right-2.5 size-8 rounded-full bg-card/90 hover:bg-card shadow-xs flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
          >
            <Heart
              className={cn(
                "size-4 transition-colors",
                isLiked ? "fill-coral text-coral" : "text-coral"
              )}
            />
          </button>
        </div>

        {/* 2. CARD CONTENT AREA */}
        <div className="p-3.5 space-y-2">
          {/* ROW 1: STORE (Left) | CATEGORY PILL (Right) */}
          <div className="flex items-center justify-between gap-2">
            {item.store ? (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-coral font-quicksand min-w-0">
                <Store className="size-3.5 shrink-0" />
                <span className="truncate hover:underline cursor-pointer">
                  {item.store.name}
                </span>
                {item.store.isVerified && (
                  <BadgeCheck className="size-3.5 text-sky-500 shrink-0" />
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-muted font-quicksand min-w-0">
                <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span className="truncate">Community Pet Parent</span>
              </div>
            )}
            <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-300 text-[10px] font-bold shrink-0 font-quicksand">
              {item.category}
            </span>
          </div>

          {/* TITLE & DESCRIPTION */}
          <div className="space-y-0.5">
            <Link href={`/marketplace/${item.id}`} className="block">
              <h3 className="text-sm sm:text-base font-extrabold text-ink line-clamp-1 hover:text-coral transition-colors font-quicksand leading-snug">
                {item.title}
              </h3>
            </Link>
            {item.description && (
              <p className="text-xs text-ink-muted line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            )}
          </div>

          {/* ROW 3: PRICE (Left) | RATING (Right) */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-baseline gap-1.5">
              {item.isFree ? (
                <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-quicksand">
                  Free
                </span>
              ) : (
                <>
                  <span className="text-base sm:text-lg font-extrabold text-coral font-quicksand">
                    {item.currencySymbol || "৳"}
                    {item.price.toLocaleString()}
                  </span>
                  {item.originalPrice && (
                    <span className="text-xs text-ink-faint line-through font-quicksand">
                      {item.currencySymbol || "৳"}
                      {item.originalPrice.toLocaleString()}
                    </span>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center gap-1 text-xs font-bold text-ink font-quicksand shrink-0">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              <span>{item.seller.rating}</span>
              <span className="text-ink-faint font-normal text-[11px]">
                ({item.seller.reviewCount})
              </span>
            </div>
          </div>

          {/* ROW 4: LOCATION (Left) | DATE (Right) */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-ink-muted font-quicksand pt-1 border-t border-border-peach/50">
            <div className="flex items-center gap-1 truncate min-w-0">
              <MapPin className="size-3 text-coral shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
            <div className="flex items-center gap-1 text-ink-faint shrink-0">
              <Clock className="size-3 shrink-0" />
              <span>{item.timeAgo}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. FOOTER: ACTION BUTTONS */}
      <div className="px-3.5 pb-3.5 pt-2.5 border-t border-border-peach/60">
        {/* ACTION BUTTONS: Add to Cart & Buy Now */}
        <div className="grid grid-cols-2 gap-2">
          <PrimaryButton
            variant={addedToCart ? "success" : "outline"}
            size="sm"
            onClick={handleAddToCart}
            leftIcon={
              addedToCart ? (
                <Check className="size-3.5" />
              ) : (
                <ShoppingBag className="size-3.5" />
              )
            }
            className="text-xs h-9 px-2 font-quicksand font-bold"
          >
            {addedToCart ? "Added" : "Add to Cart"}
          </PrimaryButton>
          <PrimaryButton
            variant="primary"
            size="sm"
            onClick={handleBuyNow}
            leftIcon={<Zap className="size-3.5" />}
            className="text-xs h-9 px-2 font-quicksand font-bold"
          >
            Buy Now
          </PrimaryButton>
        </div>
      </div>
    </article>
  );
}
