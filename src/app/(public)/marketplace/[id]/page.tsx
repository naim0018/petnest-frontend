"use client";

import React, { useState } from "react";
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
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import CommonWrapper from "@/components/common/CommonWrapper";
import PrimaryButton from "@/components/common/PrimaryButton";
import { useGetPublicMarketplaceListingByIdQuery } from "@/store/Api/Marketplace/marketplace.api";

export default function MarketplaceDetailPage() {
  const params = useParams();
  const id = String(params?.id || "");
  const [imgIdx, setImgIdx] = useState(0);

  const { data, isLoading, isError } = useGetPublicMarketplaceListingByIdQuery(
    { id },
    { skip: !id }
  );
  const item = data?.data;

  if (isLoading) {
    return (
      <CommonWrapper className="py-20 flex items-center justify-center gap-2 text-ink-muted font-quicksand">
        <Loader2 className="size-5 animate-spin text-coral" />
        <span className="text-sm font-bold">Loading listing...</span>
      </CommonWrapper>
    );
  }

  if (isError || !item) {
    return (
      <CommonWrapper className="py-16 text-center space-y-4 font-quicksand">
        <h1 className="text-2xl font-extrabold text-ink">Listing Not Found</h1>
        <p className="text-sm text-ink-muted">
          This marketplace listing may have been removed or sold.
        </p>
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-coral text-white text-xs font-bold"
        >
          <ArrowLeft className="size-4" />
          Back to Marketplace
        </Link>
      </CommonWrapper>
    );
  }

  const allImages: string[] = [
    item.thumbnailImage,
    item.coverImage,
    ...(Array.isArray(item.galleryImages) ? item.galleryImages : []),
  ].filter((u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx);
  if (allImages.length === 0) allImages.push("/CareGuideCard/budgie-faq-mascot.png");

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
        {/* Left Image Slider */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-4/3 rounded-2xl overflow-hidden border border-border-peach bg-surface-muted group">
            <img
              src={allImages[imgIdx % allImages.length]}
              alt={item.title}
              className="w-full h-full object-cover object-top"
            />
            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setImgIdx((i) => (i === 0 ? allImages.length - 1 : i - 1))
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setImgIdx((i) => (i + 1) % allImages.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 size-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>
          {allImages.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {allImages.map((src, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setImgIdx(idx)}
                  className={`size-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                    imgIdx === idx ? "border-coral" : "border-border-peach"
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details */}
        <div className="lg:col-span-6 space-y-5 bg-card border border-border-peach rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-coral/10 text-coral">
              {item.category}
            </span>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                item.inStock
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-rose-500/10 text-rose-600"
              }`}
            >
              {item.inStock ? `In Stock (${item.stock})` : "Out of Stock"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink leading-tight">
            {item.title}
          </h1>

          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-extrabold text-coral">
              ৳{Number(item.price || 0).toLocaleString()}
            </span>
            {item.originalPrice && (
              <span className="text-sm text-ink-faint line-through">
                ৳{Number(item.originalPrice).toLocaleString()}
              </span>
            )}
          </div>

          {item.description && (
            <p className="text-sm text-ink-muted leading-relaxed whitespace-pre-line">
              {item.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-xs text-ink-muted pt-2 border-t border-border-peach/60">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4 text-coral" />
              {item.location || "Dhaka, Bangladesh"}
            </span>
            {item.createdAt && (
              <span className="flex items-center gap-1.5">
                <Clock className="size-4" />
                {new Date(item.createdAt).toLocaleDateString()}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-surface-soft border border-border-peach/60">
            <div>
              <p className="text-sm font-bold text-ink flex items-center gap-1.5">
                {item.storeName || "PetNest Official Direct"}
                <BadgeCheck className="size-4 text-sky-500" />
              </p>
              <p className="text-xs text-amber-500 font-bold flex items-center gap-1">
                <Star className="size-3.5 fill-amber-400" />
                4.9 Verified Store
              </p>
            </div>
            <Store className="size-5 text-coral" />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <PrimaryButton
              type="button"
              variant="outline"
              size="md"
              className="rounded-xl!"
              leftIcon={<ShoppingBag className="size-4" />}
              onClick={() => toast.success(`Added "${item.title}" to cart`)}
            >
              Add to Cart
            </PrimaryButton>
            <PrimaryButton
              type="button"
              variant="primary"
              size="md"
              className="rounded-xl!"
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
