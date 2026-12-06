"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import DynamicTable, { Column } from "@/components/common/DynamicTable";
import PrimaryButton from "@/components/common/PrimaryButton";
import { StatsCard } from "@/components/common/StatsCard";
import Avatar from "@/components/common/Avatar";
import { useHeaderAction } from "@/context/HeaderActionContext";
import { useGetAdminStoresQuery } from "@/store/Api/Marketplace/marketplace.api";
import {
  Store,
  Plus,
  ShieldCheck,
  AlertCircle,
  Eye,
  BadgeCheck,
} from "lucide-react";

interface StoreOwner {
  id: string;
  name: string;
  email: string;
}

interface AdminStoreRecord {
  id: string;
  userId: string;
  name: string;
  slug: string;
  description: string;
  phone: string;
  address: string;
  logo?: string | null;
  status: "PENDING" | "RESUBMITTED" | "APPROVED" | "REJECTED";
  verificationStatus?: "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";
  rejectionReason?: string | null;
  pendingChanges?: Record<string, any> | null;
  ordersCount: number;
  owner: StoreOwner | null;
  createdAt: string;
  updatedAt: string;
}

const statusConfig: Record<
  AdminStoreRecord["status"],
  { label: string; className: string }
> = {
  APPROVED: {
    label: "Approved",
    className:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",
  },
  PENDING: {
    label: "Pending",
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
};

const verificationConfig: Record<
  NonNullable<AdminStoreRecord["verificationStatus"]>,
  { label: string; className: string }
> = {
  VERIFIED: {
    label: "Verified",
    className:
      "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400",
  },
  PENDING: {
    label: "Review KYC",
    className:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400",
  },
  UNVERIFIED: {
    label: "Unverified",
    className: "bg-surface-muted text-ink-muted",
  },
};

export default function StoresPage() {
  const { setHeaderAction } = useHeaderAction();
  const { data: response, isLoading } = useGetAdminStoresQuery();

  useEffect(() => {
    setHeaderAction(
      <Link href="/admin/marketplace/stores/create">
        <PrimaryButton
          variant="primary"
          size="sm"
          leftIcon={<Plus className="size-4" />}
        >
          Add Partner Store
        </PrimaryButton>
      </Link>
    );
    return () => setHeaderAction(null);
  }, [setHeaderAction]);

  const payload = response?.data ?? response;
  const stores: AdminStoreRecord[] = useMemo(
    () => (Array.isArray(payload?.items) ? payload.items : []),
    [payload]
  );

  const stats = payload?.stats ?? {
    total: stores.length,
    approved: stores.filter((s) => s.status === "APPROVED").length,
    pending: stores.filter((s) => s.status === "PENDING").length,
    rejected: stores.filter((s) => s.status === "REJECTED").length,
  };

  const columns: Column<AdminStoreRecord>[] = [
    {
      key: "name",
      label: "Store / Partner Brand",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={row.logo || undefined}
            name={row.name}
            alt={row.name}
            size="md"
            ring="solid"
            badge={row.status === "APPROVED" ? "online" : undefined}
          />
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-bold text-ink leading-tight">{row.name}</p>
              {row.verificationStatus === "VERIFIED" && (
                <BadgeCheck
                  className="size-4 text-sky-500 shrink-0"
                  aria-label="Verified Seller"
                />
              )}
            </div>
            <p className="text-xs text-ink-muted">/{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "owner",
      label: "Owner",
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-ink">
            {row.owner?.name || "Unknown Owner"}
          </p>
          <p className="text-xs text-ink-muted">{row.owner?.email || "—"}</p>
        </div>
      ),
    },
    {
      key: "phone",
      label: "Contact",
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-ink">{row.phone}</p>
          <p className="text-xs text-ink-muted max-w-[200px] truncate">
            {row.address}
          </p>
        </div>
      ),
    },
    {
      key: "ordersCount",
      label: "Orders",
      sortable: true,
      align: "center",
      render: (row) => (
        <span className="font-semibold text-xs px-2.5 py-1 rounded-md bg-surface-muted text-ink">
          {row.ordersCount ?? 0}
        </span>
      ),
    },
    {
      key: "status",
      label: "Store Status",
      sortable: true,
      align: "center",
      render: (row) => {
        const cfg = statusConfig[row.status] ?? statusConfig.PENDING;
        return (
          <div className="inline-flex flex-col items-center gap-1">
            <span
              className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.className}`}
            >
              {cfg.label}
            </span>
            {row.pendingChanges && (
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                Pending Edit
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "verificationStatus",
      label: "Badge",
      sortable: true,
      align: "center",
      render: (row) => {
        const key = row.verificationStatus ?? "UNVERIFIED";
        const cfg = verificationConfig[key];
        return (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.className}`}
          >
            {key === "VERIFIED" && <BadgeCheck className="size-3.5" />}
            {cfg.label}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "Details",
      align: "center",
      render: (row) => (
        <Link
          href={`/admin/marketplace/stores/${row.id}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-coral bg-coral/10 hover:bg-coral/20 transition-colors"
        >
          <Eye className="size-3.5" />
          View
        </Link>
      ),
    },
  ];

  return (
    <div className="w-full space-y-6">
      <AnimatedContainer delay={0.05}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            title="Total User Stores"
            value={`${stats.total} Stores`}
            trendText="All registered merchant stores"
            trendType="neutral"
            icon={<Store className="size-5 text-coral" />}
          />
          <StatsCard
            title="Approved Stores"
            value={`${stats.approved} Active`}
            trendText="Verified & live on PetNest"
            trendType="positive"
            icon={<ShieldCheck className="size-5 text-coral" />}
          />
          <StatsCard
            title="Pending Approval"
            value={`${stats.pending} Applications`}
            trendText="Awaiting admin review"
            trendType="neutral"
            icon={<AlertCircle className="size-5 text-coral" />}
          />
        </div>
      </AnimatedContainer>

      <AnimatedContainer delay={0.1}>
        <DynamicTable
          data={stores}
          columns={columns}
          loading={isLoading}
          searchable
          searchPlaceholder="Search stores, owners, or phone..."
          pagination
          pageSize={10}
          title="User Stores Directory"
          hoverable
          emptyMessage="No user stores found yet."
        />
      </AnimatedContainer>
    </div>
  );
}
