"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  ShoppingBag,
  Star,
  Store,
  Zap,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import CommonWrapper from "@/components/common/CommonWrapper";
import PrimaryButton from "@/components/common/PrimaryButton";
import { MARKETPLACE_ITEMS } from "../_components/marketplaceData";

export default function MarketplaceDetailPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const item = MARKETPLACE_ITEMS.find((l) => l.id === id);

  if (!item) {
    return (
      <CommonWrapper className="py-16 text-center space-y-4 font-quicksand">
        <h1 className="text-2xl font-extrabold text-ink">Listing Not Found</h1>
        <p className="text-sm text-ink-muted">
          This marketplace listing may have been removed or sold.
        </p>
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-coral text-white text-xs font-bold"
        >
          <ArrowLeft className="size-4" />
          Back to Marketplace
        </Link>
      </CommonWrapper>
    );
  }

  return (
    <CommonWrapper className="py-8 space-y-6 font-quicksand">
      <Link
        href="/marketplace"
        className="inline-flex items-center gap-2 text-xs font-bold text-ink-muted hover:text-coral transition-colors"
      >
        <ArrowLeft className="size-4" />
        <span>Back to Marketplace</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Image */}
        <div className="lg:col-span-6 relative aspect-4/3 rounded-2xl overflow-hidden border border-border-peach bg-surface-muted">
          <Image
            src={item.thumbnailImage || item.coverImage || item.image}
            alt={item.title}
            fill
            priority
            className="object-cover"
          />
        </div>

        {/* Right Details */}
        <div className="lg:col-span-6 space-y-5 bg-card border border-border-peach rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 flex-wrap">
            {item.badge && (
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-coral/10 text-coral">
                {item.badge}
              </span>
            )}
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600">
              In Stock
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink leading-tight">
            {item.title}
          </h1>

          <div className="flex items-baseline gap-3">
            {item.isFree ? (
              <span className="text-2xl font-extrabold text-emerald-600">
                Free
              </span>
            ) : (
              <>
                <span className="text-2xl font-extrabold text-coral">
                  {item.currencySymbol || "৳"}
                  {item.price.toLocaleString()}
                </span>
                {item.originalPrice && (
                  <span className="text-sm text-ink-faint line-through">
                    {item.currencySymbol || "৳"}
                    {item.originalPrice.toLocaleString()}
                  </span>
                )}
              </>
            )}
          </div>

          {item.description && (
            <p className="text-sm text-ink-muted leading-relaxed">
              {item.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-ink-muted pt-2 border-t border-border-peach/60">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 text-coral" />
              {item.location}
            </span>
            {item.timeAgo && (
              <span className="flex items-center gap-1.5">
                <Clock className="size-4" />
                {item.timeAgo}
              </span>
            )}
          </div>

          {/* Seller */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-surface-soft border border-border-peach/60">
            <div className="flex items-center gap-3">
              <Image
                src={item.seller.avatar}
                alt={item.seller.name}
                width={40}
                height={40}
                className="rounded-full object-cover border border-border-peach"
              />
              <div>
                <p className="text-sm font-bold text-ink flex items-center gap-1.5">
                  {item.store ? item.store.name : item.seller.name}
                  {item.store?.isVerified && (
                    <BadgeCheck className="size-4 text-sky-500" />
                  )}
                </p>
                <p className="text-xs text-amber-500 font-bold flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400" />
                  {item.seller.rating} ({item.seller.reviewCount} reviews)
                </p>
              </div>
            </div>
            {item.store && <Store className="size-5 text-coral" />}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <PrimaryButton
              type="button"
              variant="outline"
              size="md"
              leftIcon={<ShoppingBag className="size-4" />}
              onClick={() => toast.success(`Added "${item.title}" to cart`)}
            >
              Add to Cart
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="primary"
              size="md"
              leftIcon={<Zap className="size-4" />}
              onClick={() => toast.info("Checkout flow coming soon")}
            >
              Buy Now
            </PrimaryButton>
          </div>
        </div>
      </div>
    </CommonWrapper>
  );
}
