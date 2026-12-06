"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import PrimaryButton from "@/components/common/PrimaryButton";
import { useHeaderAction } from "@/context/HeaderActionContext";
import {
  useGetAdminListingDetailQuery,
  useUpdateListingStatusMutation,
} from "@/store/Api/Marketplace/marketplace.api";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Package,
  ShieldAlert,
  Store,
  Tag,
  XCircle,
} from "lucide-react";

const domainToApiType: Record<
  string,
  "pets" | "food" | "accessories" | "books" | "medicine"
> = {
  LIVE_PET: "pets",
  PET_FOOD: "food",
  ACCESSORY: "accessories",
  BOOK: "books",
  MEDICINE: "medicine",
};

const domainLabels: Record<string, string> = {
  LIVE_PET: "Live Pet",
  PET_FOOD: "Pet Food",
  ACCESSORY: "Accessories",
  BOOK: "Books & Media",
  MEDICINE: "Medicine & Care",
};

const statusBadges: Record<string, { label: string; className: string }> = {
  ACTIVE: {
    label: "Active",
    className:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  },
  PENDING_REVIEW: {
    label: "Pending Review",
    className:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  },
  RESUBMITTED: {
    label: "Resubmitted",
    className:
      "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400",
  },
  DRAFT: {
    label: "Draft",
    className: "bg-surface-muted text-ink-muted",
  },
};

export default function AdminReviewListingDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setHeaderAction } = useHeaderAction();

  const listingId = params?.id;
  const domainParam = (searchParams?.get("domain") || "").toUpperCase();
  const apiType = domainToApiType[domainParam];

  const { data: response, isLoading, isError } = useGetAdminListingDetailQuery(
    { type: apiType || "food", id: listingId },
    { skip: !listingId || !apiType }
  );

  const [updateListingStatus, { isLoading: isUpdating }] =
    useUpdateListingStatusMutation();

  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectionNote, setRejectionNote] = useState("");

  useEffect(() => {
    setHeaderAction(
      <Link href="/admin/marketplace/review">
        <PrimaryButton
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft className="size-4" />}
        >
          Back to Review Queue
        </PrimaryButton>
      </Link>
    );
    return () => setHeaderAction(null);
  }, [setHeaderAction]);

  const item = response?.data ?? response;

  const handleDecision = async (nextStatus: "ACTIVE" | "REJECTED") => {
    if (!listingId || !apiType) return;
    try {
      await updateListingStatus({
        type: apiType,
        id: listingId,
        status: nextStatus,
        rejectionReason:
          nextStatus === "REJECTED" && rejectionNote.trim()
            ? rejectionNote.trim()
            : undefined,
      }).unwrap();
      toast.success(
        nextStatus === "ACTIVE"
          ? "Listing approved and published to shop."
          : "Listing rejected."
      );
      router.push("/admin/marketplace/review");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update listing status.");
    }
  };

  if (!apiType) {
    return (
      <div className="w-full rounded-xl border border-border-peach bg-card p-8 text-center space-y-2">
        <ShieldAlert className="size-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-ink">Missing Listing Domain</h2>
        <p className="text-sm text-ink-muted">
          Open this listing from the Review Queue so its category domain is included.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full space-y-4 animate-pulse">
        <div className="h-56 rounded-xl bg-card border border-border-peach" />
        <div className="h-44 rounded-xl bg-card border border-border-peach" />
      </div>
    );
  }

  if (isError || !item?.id) {
    return (
      <div className="w-full rounded-xl border border-border-peach bg-card p-8 text-center space-y-2">
        <ShieldAlert className="size-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-ink">Listing Not Found</h2>
        <p className="text-sm text-ink-muted">
          The requested listing could not be loaded.
        </p>
      </div>
    );
  }

  const badge = statusBadges[item.status] ?? {
    label: item.status,
    className: "bg-surface-muted text-ink-muted",
  };
  const gallery: string[] = Array.isArray(item.galleryImages)
    ? item.galleryImages
    : [];
  const tags: string[] = Array.isArray(item.tags) ? item.tags : [];

  return (
    <div className="w-full space-y-6 font-quicksand">
      <AnimatedContainer className="w-full rounded-xl border border-border-peach bg-card p-6 shadow-xs space-y-6">
        {/* Top Action Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border-peach">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-ink">{item.title}</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.className}`}
              >
                {badge.label}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-surface-muted text-ink-muted">
                {domainLabels[item.domain] || item.domain}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <Store className="size-3.5 text-coral" />
                {item.storeName || "Seller Store"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5 text-coral" />
                Submitted{" "}
                {new Date(item.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {item.status !== "REJECTED" && (
              <PrimaryButton
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdating}
                leftIcon={<XCircle className="size-4" />}
                onClick={() => setShowRejectBox((prev) => !prev)}
              >
                Reject
              </PrimaryButton>
            )}
            {item.status !== "ACTIVE" && (
              <PrimaryButton
                type="button"
                variant="primary"
                size="sm"
                disabled={isUpdating}
                leftIcon={<CheckCircle2 className="size-4" />}
                onClick={() => handleDecision("ACTIVE")}
              >
                Approve Listing
              </PrimaryButton>
            )}
          </div>
        </div>

        {/* Optional Reject Note Box */}
        {showRejectBox && (
          <div className="p-4 rounded-xl bg-surface-soft border border-border-peach space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink">
              Rejection Note (Optional)
            </label>
            <textarea
              rows={3}
              value={rejectionNote}
              onChange={(e) => setRejectionNote(e.target.value)}
              placeholder="Optional note explaining what the seller should fix before resubmitting..."
              className="w-full rounded-lg border border-border-peach bg-card px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-coral/30"
            />
            <div className="flex justify-end gap-2">
              <PrimaryButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowRejectBox(false)}
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="primary"
                size="sm"
                disabled={isUpdating}
                onClick={() => handleDecision("REJECTED")}
              >
                Confirm Reject
              </PrimaryButton>
            </div>
          </div>
        )}

        {item.status === "REJECTED" && item.rejectionReason && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
            <p className="text-xs font-bold text-rose-700 dark:text-rose-400 mb-0.5">
              Rejection Note
            </p>
            <p className="text-xs text-rose-700/90 dark:text-rose-300">
              {item.rejectionReason}
            </p>
          </div>
        )}

        {/* Product Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Images */}
          <div className="space-y-3">
            <div className="w-full h-64 rounded-xl border border-border-peach bg-surface-soft flex items-center justify-center overflow-hidden p-3">
              {item.thumbnailImage || item.coverImage ? (
                <img
                  src={item.thumbnailImage || item.coverImage}
                  alt={item.title}
                  className="max-h-full max-w-full object-contain rounded-lg"
                />
              ) : (
                <Package className="size-10 text-ink-muted" />
              )}
            </div>

            {gallery.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {gallery.map((url, idx) => (
                  <a
                    key={idx}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-16 rounded-lg border border-border-peach overflow-hidden bg-surface-soft flex items-center justify-center"
                  >
                    <img
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right: Pricing, Description, Specs, Tags */}
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <p className="text-xs text-ink-muted mb-1">Price</p>
                <p className="text-sm font-bold text-ink">
                  ৳{Number(item.price || 0).toLocaleString()}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <p className="text-xs text-ink-muted mb-1">Sale Price</p>
                <p className="text-sm font-bold text-ink">
                  {item.salePrice
                    ? `৳${Number(item.salePrice).toLocaleString()}`
                    : "—"}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <p className="text-xs text-ink-muted mb-1">Buying Cost</p>
                <p className="text-sm font-bold text-ink">
                  {item.buyingPrice
                    ? `৳${Number(item.buyingPrice).toLocaleString()}`
                    : "—"}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <p className="text-xs text-ink-muted mb-1">Stock / Qty</p>
                <p className="text-sm font-bold text-ink">
                  {item.stockQuantity ?? item.quantity ?? 1}
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                Full Description
              </h3>
              <p className="text-sm text-ink leading-relaxed whitespace-pre-line bg-surface-soft p-4 rounded-xl border border-border-peach/60">
                {item.description || "No description provided."}
              </p>
            </div>

            {tags.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2 flex items-center gap-1.5">
                  <Tag className="size-3.5 text-coral" />
                  SEO Tags
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-1 rounded-md bg-coral/10 text-coral text-xs font-bold"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Domain-specific highlights */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {item.brand && (
                <div className="p-3 rounded-lg bg-surface-soft border border-border-peach/60">
                  <span className="text-ink-muted block">Brand</span>
                  <span className="font-bold text-ink">{item.brand}</span>
                </div>
              )}
              {item.species?.name && (
                <div className="p-3 rounded-lg bg-surface-soft border border-border-peach/60">
                  <span className="text-ink-muted block">Species</span>
                  <span className="font-bold text-ink">{item.species.name}</span>
                </div>
              )}
              {item.targetSpecies?.name && (
                <div className="p-3 rounded-lg bg-surface-soft border border-border-peach/60">
                  <span className="text-ink-muted block">Target Species</span>
                  <span className="font-bold text-ink">
                    {item.targetSpecies.name}
                  </span>
                </div>
              )}
              {item.breed?.name && (
                <div className="p-3 rounded-lg bg-surface-soft border border-border-peach/60">
                  <span className="text-ink-muted block">Breed</span>
                  <span className="font-bold text-ink">{item.breed.name}</span>
                </div>
              )}
              {item.category && (
                <div className="p-3 rounded-lg bg-surface-soft border border-border-peach/60">
                  <span className="text-ink-muted block">Category</span>
                  <span className="font-bold text-ink">{item.category}</span>
                </div>
              )}
              {item.foodType && (
                <div className="p-3 rounded-lg bg-surface-soft border border-border-peach/60">
                  <span className="text-ink-muted block">Food Type</span>
                  <span className="font-bold text-ink">{item.foodType}</span>
                </div>
              )}
              {item.author && (
                <div className="p-3 rounded-lg bg-surface-soft border border-border-peach/60">
                  <span className="text-ink-muted block">Author</span>
                  <span className="font-bold text-ink">{item.author}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </AnimatedContainer>
    </div>
  );
}
