"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import DynamicTable, { Column } from "@/components/common/DynamicTable";
import PrimaryButton from "@/components/common/PrimaryButton";
import { StatsCard } from "@/components/common/StatsCard";
import {
  useGetAdminMarketplaceListingsQuery,
  useUpdateListingStatusMutation,
} from "@/store/Api/Marketplace/marketplace.api";
import { toast } from "sonner";
import { Clock, Check, Eye, ShoppingBag, Store, ShieldCheck } from "lucide-react";

interface PendingReviewItem {
  id: string;
  title: string;
  domain: string;
  price: number;
  salePrice?: number | null;
  storeName?: string | null;
  thumbnailImage?: string | null;
  status: string;
  createdAt: string;
}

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

export default function ReviewListingPage() {
  const { data: response, isLoading } = useGetAdminMarketplaceListingsQuery({
    status: "PENDING_REVIEW,RESUBMITTED",
    limit: 100,
  });
  const [updateListingStatus, { isLoading: isUpdating }] =
    useUpdateListingStatusMutation();

  const items: PendingReviewItem[] = useMemo(() => {
    const raw = (response as any)?.data?.items ?? (response as any)?.items ?? [];
    return Array.isArray(raw) ? raw : [];
  }, [response]);

  const handleQuickApprove = async (item: PendingReviewItem) => {
    const apiType = domainToApiType[item.domain];
    if (!apiType) {
      toast.error("Unknown listing domain");
      return;
    }

    try {
      await updateListingStatus({
        type: apiType,
        id: item.id,
        status: "ACTIVE",
      }).unwrap();
      toast.success(`"${item.title}" approved and published to shop.`);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update listing status.");
    }
  };

  const uniqueStores = useMemo(
    () => new Set(items.map((i) => i.storeName).filter(Boolean)).size,
    [items]
  );

  const columns: Column<PendingReviewItem>[] = [
    {
      key: "title",
      label: "Listing",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.thumbnailImage ? (
            <img
              src={row.thumbnailImage}
              alt={row.title}
              className="size-10 rounded-lg object-cover border border-border-peach shrink-0"
            />
          ) : (
            <div className="size-10 rounded-lg bg-surface-muted border border-border-peach flex items-center justify-center shrink-0">
              <ShoppingBag className="size-4 text-coral" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-ink leading-tight truncate max-w-[260px]">
              {row.title}
            </p>
            <p className="text-xs text-ink-muted">
              {domainLabels[row.domain] || row.domain}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "storeName",
      label: "Seller Store",
      sortable: true,
      render: (row) => (
        <span className="text-xs font-semibold text-ink">
          {row.storeName || "Seller Store"}
        </span>
      ),
    },
    {
      key: "price",
      label: "Price",
      sortable: true,
      align: "center",
      render: (row) => (
        <span className="text-xs font-bold text-ink">
          ৳{Number(row.salePrice ?? row.price ?? 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      align: "center",
      render: (row) =>
        row.status === "RESUBMITTED" ? (
          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400">
            Resubmitted
          </span>
        ) : (
          <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
            Pending Review
          </span>
        ),
    },
    {
      key: "createdAt",
      label: "Submitted",
      sortable: true,
      align: "center",
      render: (row) => (
        <span className="text-xs text-ink-muted">
          {new Date(row.createdAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Review",
      align: "center",
      render: (row) => (
        <div className="inline-flex items-center gap-2">
          <Link
            href={`/admin/marketplace/review/${row.id}?domain=${row.domain}`}
          >
            <PrimaryButton
              type="button"
              variant="outline"
              size="sm"
              leftIcon={<Eye className="size-3.5" />}
            >
              View
            </PrimaryButton>
          </Link>
          <PrimaryButton
            type="button"
            variant="primary"
            size="sm"
            disabled={isUpdating}
            leftIcon={<Check className="size-3.5" />}
            onClick={() => handleQuickApprove(row)}
          >
            Approve
          </PrimaryButton>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-6">
      <AnimatedContainer delay={0.05}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            title="Pending Review"
            value={`${items.length} Listings`}
            trendText="Awaiting admin approval"
            trendType="neutral"
            icon={<Clock className="size-5 text-coral" />}
          />
          <StatsCard
            title="Submitting Stores"
            value={`${uniqueStores} Stores`}
            trendText="Approved seller stores"
            trendType="positive"
            icon={<Store className="size-5 text-coral" />}
          />
          <StatsCard
            title="Moderation Mode"
            value="Manual Review"
            trendText="Approved items go live in shop"
            trendType="positive"
            icon={<ShieldCheck className="size-5 text-coral" />}
          />
        </div>
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <DynamicTable
          data={items}
          columns={columns}
          loading={isLoading}
          searchable
          searchPlaceholder="Search pending listings or stores..."
          pagination
          pageSize={10}
          title="Listings Pending Admin Review"
          hoverable
          emptyMessage="No listings waiting for review."
        />
      </AnimatedContainer>
    </div>
  );
}
