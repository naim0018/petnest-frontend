"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Store,
  Clock,
  CheckCircle2,
  AlertCircle,
  Phone,
  MapPin,
  BadgeCheck,
  Pencil,
  Package,
  ShoppingBag,
  Wallet,
  Settings,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import PrimaryButton from "@/components/common/PrimaryButton";
import DynamicTable, { Column } from "@/components/common/DynamicTable";
import { StatsCard } from "@/components/common/StatsCard";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import { FileUpload } from "@/components/common/DynamicForm/FormFields/FileUpload";
import {
  useGetMyStoreQuery,
  useGetMyStoreOverviewQuery,
  useCreateStoreMutation,
  useResubmitStoreMutation,
  useResubmitSellerListingMutation,
} from "@/store/Api/Marketplace/marketplace.api";
import { useUploadMediaMutation } from "@/store/Api/Media/media.api";
import type { UserStore } from "@/store/Api/Marketplace/marketplace.types";

interface StoreListingRow {
  id: string;
  title: string;
  description?: string | null;
  domain: string;
  price: number;
  salePrice?: number | null;
  status: string;
  rejectionReason?: string | null;
  thumbnailImage?: string | null;
  createdAt: string;
}

const domainToApiType: Record<string, string> = {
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

const listingStatusStyles: Record<string, { label: string; className: string }> = {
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
  DRAFT: {
    label: "Draft",
    className: "bg-surface-muted text-ink-muted",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400",
  },
  SOLD_OUT: {
    label: "Sold Out",
    className: "bg-surface-muted text-ink-muted",
  },
};

export default function UserStorePage() {
  const { data: storeResponse, isLoading } = useGetMyStoreQuery();
  const store: UserStore | null = storeResponse?.data || null;
  const isApproved = store?.status === "APPROVED";

  const { data: overviewRes, isLoading: isOverviewLoading } =
    useGetMyStoreOverviewQuery(undefined, { skip: !isApproved });

  const [createStore, { isLoading: isCreating }] = useCreateStoreMutation();
  const [resubmitStore, { isLoading: isResubmitting }] =
    useResubmitStoreMutation();
  const [resubmitSellerListing, { isLoading: isResubmittingListing }] =
    useResubmitSellerListingMutation();
  const [uploadMedia] = useUploadMediaMutation();

  const [resubmitTarget, setResubmitTarget] = useState<StoreListingRow | null>(
    null
  );
  const [editListingTitle, setEditListingTitle] = useState("");
  const [editListingPrice, setEditListingPrice] = useState("");
  const [editListingDesc, setEditListingDesc] = useState("");

  const [isEditingRejected, setIsEditingRejected] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const overview = overviewRes?.data ?? overviewRes;
  const listings: StoreListingRow[] = useMemo(
    () => (Array.isArray(overview?.listings) ? overview.listings : []),
    [overview]
  );
  const recentOrders: any[] = useMemo(
    () => (Array.isArray(overview?.recentOrders) ? overview.recentOrders : []),
    [overview]
  );
  const stats = overview?.stats ?? {
    activeListings: 0,
    pendingReview: 0,
    totalListings: 0,
    totalOrders: 0,
    totalRevenue: 0,
  };

  const uploadDoc = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "marketplace");
    const res = await uploadMedia(fd).unwrap();
    if (!res?.data?.url) throw new Error("Upload failed");
    return res.data.url as string;
  };

  const openResubmitForm = () => {
    if (!store) return;
    setName(store.name || "");
    setPhone(store.phone || "");
    setAddress(store.address || "");
    setDescription(store.description || "");
    setLogoFile(null);
    setIsEditingRejected(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !description.trim()) {
      toast.error("Please fill in all required store fields");
      return;
    }

    try {
      let logoUrl: string | undefined;
      if (logoFile) logoUrl = await uploadDoc(logoFile);

      await createStore({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        description: description.trim(),
        logo: logoUrl,
      }).unwrap();

      toast.success("Store application submitted! Waiting for admin approval.");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create store");
    }
  };

  const handleResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !description.trim()) {
      toast.error("Please fill in all required store fields");
      return;
    }

    try {
      let logoUrl: string | undefined;
      if (logoFile) logoUrl = await uploadDoc(logoFile);

      await resubmitStore({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        description: description.trim(),
        logo: logoUrl,
      }).unwrap();

      toast.success("Store application resubmitted for admin review!");
      setIsEditingRejected(false);
      setLogoFile(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to resubmit store application");
    }
  };

  const openListingResubmit = (row: StoreListingRow) => {
    setResubmitTarget(row);
    setEditListingTitle(row.title || "");
    setEditListingPrice(String(row.price ?? ""));
    setEditListingDesc(row.description || "");
  };

  const handleListingResubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resubmitTarget) return;
    const apiType = domainToApiType[resubmitTarget.domain];
    if (!apiType) return;

    const parsedPrice = parseFloat(editListingPrice);
    if (!editListingTitle.trim() || !parsedPrice || parsedPrice <= 0) {
      toast.error("Please enter a valid title and price");
      return;
    }

    try {
      await resubmitSellerListing({
        type: apiType,
        id: resubmitTarget.id,
        title: editListingTitle.trim(),
        price: parsedPrice,
        description: editListingDesc.trim() || undefined,
      }).unwrap();
      toast.success("Listing resubmitted for admin review!");
      setResubmitTarget(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to resubmit listing");
    }
  };

  const listingColumns: Column<StoreListingRow>[] = [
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
              <Package className="size-4 text-coral" />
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
      render: (row) => {
        const cfg = listingStatusStyles[row.status] ?? {
          label: row.status,
          className: "bg-surface-muted text-ink-muted",
        };
        return (
          <div className="inline-flex flex-col items-center gap-1">
            <span
              className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.className}`}
            >
              {cfg.label}
            </span>
            {row.status === "REJECTED" && row.rejectionReason && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 max-w-[180px] truncate" title={row.rejectionReason}>
                {row.rejectionReason}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Action",
      align: "center",
      render: (row) =>
        row.status === "REJECTED" ? (
          <PrimaryButton
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Pencil className="size-3.5" />}
            onClick={() => openListingResubmit(row)}
          >
            Resubmit
          </PrimaryButton>
        ) : (
          <span className="text-xs text-ink-muted">—</span>
        ),
    },
    {
      key: "createdAt",
      label: "Created",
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
  ];

  if (isLoading) {
    return (
      <div className="w-full space-y-4 animate-pulse">
        <div className="h-48 rounded-lg bg-card border border-border-peach" />
      </div>
    );
  }

  // APPROVED STORE -> STORE OVERVIEW DASHBOARD
  if (store && isApproved) {
    return (
      <div className="w-full space-y-6 font-quicksand">
        {/* 4 Stats Cards */}
        <AnimatedContainer delay={0.05}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Active Listings"
              value={`${stats.activeListings}`}
              trendText={`${stats.totalListings} total listings`}
              trendType="positive"
              icon={<Package className="size-5 text-coral" />}
            />
            <StatsCard
              title="Pending Review"
              value={`${stats.pendingReview}`}
              trendText="Awaiting admin approval"
              trendType="neutral"
              icon={<Clock className="size-5 text-coral" />}
            />
            <StatsCard
              title="Total Orders"
              value={`${stats.totalOrders}`}
              trendText="All store orders"
              trendType="positive"
              icon={<ShoppingBag className="size-5 text-coral" />}
            />
            <StatsCard
              title="Total Revenue"
              value={`৳${Number(stats.totalRevenue || 0).toLocaleString()}`}
              trendText="Excludes cancelled orders"
              trendType="positive"
              icon={<Wallet className="size-5 text-coral" />}
            />
          </div>
        </AnimatedContainer>

        {/* My Store Listings Table */}
        <AnimatedContainer delay={0.1}>
          <DynamicTable
            data={listings}
            columns={listingColumns}
            loading={isOverviewLoading}
            searchable
            searchPlaceholder="Search your listings..."
            pagination
            pageSize={10}
            title="My Store Listings"
            hoverable
            emptyMessage="No listings yet. Create your first listing from the sidebar."
          />
        </AnimatedContainer>

        {/* Recent Orders */}
        <AnimatedContainer
          delay={0.15}
          className="rounded-xl border border-border-peach bg-card p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-border-peach pb-3">
            <h3 className="text-base font-bold text-ink">Recent Orders</h3>
            <Link
              href="/user/store/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-coral hover:underline"
            >
              View All Orders
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-ink-muted py-4 text-center">
              No orders received yet.
            </p>
          ) : (
            <div className="divide-y divide-border-peach/60">
              {recentOrders.map((order: any) => (
                <div
                  key={order.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-ink truncate">
                      {order.itemTitle}
                    </p>
                    <p className="text-ink-muted">
                      #{order.orderNumber} · {order.buyerName} · Qty {order.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-bold text-ink">
                      ৳{Number(order.totalAmount || 0).toLocaleString()}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-surface-muted text-ink">
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AnimatedContainer>

        {resubmitTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
            onClick={() => setResubmitTarget(null)}
          >
            <div
              className="w-full max-w-lg rounded-xl border border-border-peach bg-card p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <h3 className="text-base font-bold text-ink">
                  Edit & Resubmit Listing
                </h3>
                {resubmitTarget.rejectionReason && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                    Admin Note: {resubmitTarget.rejectionReason}
                  </p>
                )}
              </div>

              <form onSubmit={handleListingResubmit} className="space-y-4">
                <FormInput
                  label="Listing Title"
                  required
                  value={editListingTitle}
                  onChange={(e) => setEditListingTitle(e.target.value)}
                />
                <FormInput
                  label="Price (BDT ৳)"
                  type="number"
                  step="0.01"
                  required
                  value={editListingPrice}
                  onChange={(e) => setEditListingPrice(e.target.value)}
                />
                <FormTextarea
                  label="Description"
                  rows={4}
                  value={editListingDesc}
                  onChange={(e) => setEditListingDesc(e.target.value)}
                />
                <div className="flex justify-end gap-2 pt-1">
                  <PrimaryButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setResubmitTarget(null)}
                  >
                    Cancel
                  </PrimaryButton>
                  <PrimaryButton
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={isResubmittingListing}
                  >
                    {isResubmittingListing ? "Resubmitting..." : "Resubmit"}
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PENDING / RESUBMITTED / REJECTED STORE STATUS CARD
  if (store) {
    const isPending = store.status === "PENDING";
    const isResubmitted = store.status === "RESUBMITTED";

    return (
      <div className="w-full space-y-4 font-quicksand">
        <AnimatedContainer className="rounded-lg border border-border-peach bg-card p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-peach pb-4">
            <div className="flex items-center gap-3.5">
              <div className="size-14 rounded-lg bg-surface-muted border border-border-peach flex items-center justify-center overflow-hidden shrink-0">
                {store.logo ? (
                  <Image
                    src={store.logo}
                    alt={store.name}
                    width={56}
                    height={56}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Store className="size-6 text-coral" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-ink">{store.name}</h2>
                <p className="text-xs text-ink-muted">@{store.slug}</p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold w-fit ${
                isPending
                  ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                  : isResubmitted
                  ? "bg-indigo-500/10 text-indigo-600 border border-indigo-500/20"
                  : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
              }`}
            >
              {isPending || isResubmitted ? (
                <Clock className="size-3.5" />
              ) : (
                <AlertCircle className="size-3.5" />
              )}
              <span>
                {isPending
                  ? "Pending Approval"
                  : isResubmitted
                  ? "Resubmitted"
                  : "Rejected"}
              </span>
            </span>
          </div>

          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            {store.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-ink-muted">
            <div className="flex items-center gap-2 p-3 rounded-md bg-surface-muted/50 border border-border-peach/60">
              <Phone className="size-4 text-coral shrink-0" />
              <span className="font-semibold text-ink">{store.phone}</span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-surface-muted/50 border border-border-peach/60">
              <MapPin className="size-4 text-coral shrink-0" />
              <span className="font-semibold text-ink">{store.address}</span>
            </div>
          </div>

          {(isPending || isResubmitted) && (
            <div className="p-4 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">
              {isResubmitted
                ? "Your updated store application has been resubmitted and is under admin review."
                : "Your store application is under review. Once approved by an admin, you will be able to create listings and manage orders."}
            </div>
          )}

          {store.status === "REJECTED" && (
            <div className="space-y-4">
              {store.rejectionReason && (
                <div className="p-4 rounded-md bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-300">
                  Reason: {store.rejectionReason}
                </div>
              )}

              {!isEditingRejected ? (
                <div className="flex justify-end">
                  <PrimaryButton
                    type="button"
                    variant="primary"
                    size="sm"
                    leftIcon={<Pencil className="size-4" />}
                    onClick={openResubmitForm}
                  >
                    Edit & Resubmit
                  </PrimaryButton>
                </div>
              ) : (
                <form
                  onSubmit={handleResubmit}
                  className="space-y-4 pt-4 border-t border-border-peach"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                      label="Store Name"
                      placeholder="e.g., Paws & Claws Pet Shop"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                    <FormInput
                      label="Contact Phone"
                      placeholder="e.g., +8801712345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>

                  <FormInput
                    label="Store Address / City"
                    placeholder="e.g., House 12, Road 4, Dhanmondi, Dhaka"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />

                  <FormTextarea
                    label="Store Description"
                    placeholder="Describe your store, pets, or products..."
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-ink">
                      Update Store Logo (Optional)
                    </label>
                    <FileUpload
                      accept="image/*"
                      value={logoFile}
                      onChange={(file) => setLogoFile(file as File | null)}
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <PrimaryButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditingRejected(false)}
                    >
                      Cancel
                    </PrimaryButton>
                    <PrimaryButton
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isResubmitting}
                      leftIcon={<Store className="size-4" />}
                    >
                      {isResubmitting
                        ? "Resubmitting..."
                        : "Resubmit Application"}
                    </PrimaryButton>
                  </div>
                </form>
              )}
            </div>
          )}
        </AnimatedContainer>

        {resubmitTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
            onClick={() => setResubmitTarget(null)}
          >
            <div
              className="w-full max-w-lg rounded-xl border border-border-peach bg-card p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <h3 className="text-base font-bold text-ink">
                  Edit & Resubmit Listing
                </h3>
                {resubmitTarget.rejectionReason && (
                  <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                    Admin Note: {resubmitTarget.rejectionReason}
                  </p>
                )}
              </div>

              <form onSubmit={handleListingResubmit} className="space-y-4">
                <FormInput
                  label="Listing Title"
                  required
                  value={editListingTitle}
                  onChange={(e) => setEditListingTitle(e.target.value)}
                />
                <FormInput
                  label="Price (BDT ৳)"
                  type="number"
                  step="0.01"
                  required
                  value={editListingPrice}
                  onChange={(e) => setEditListingPrice(e.target.value)}
                />
                <FormTextarea
                  label="Description"
                  rows={4}
                  value={editListingDesc}
                  onChange={(e) => setEditListingDesc(e.target.value)}
                />
                <div className="flex justify-end gap-2 pt-1">
                  <PrimaryButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setResubmitTarget(null)}
                  >
                    Cancel
                  </PrimaryButton>
                  <PrimaryButton
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={isResubmittingListing}
                  >
                    {isResubmittingListing ? "Resubmitting..." : "Resubmit"}
                  </PrimaryButton>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // NO STORE YET -> CREATE STORE FORM
  return (
    <div className="w-full space-y-4 font-quicksand">
      <AnimatedContainer className="rounded-lg border border-border-peach bg-card p-5 sm:p-6 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-2.5 border-b border-border-peach pb-3">
            <Store className="size-5 text-coral" />
            <div>
              <h2 className="text-base font-bold text-ink">Create Your Store</h2>
              <p className="text-xs text-ink-muted">
                Apply to open a seller store on PetNest. Approval is required before listing items.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Store Name"
              placeholder="e.g., Paws & Claws Pet Shop"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <FormInput
              label="Contact Phone"
              placeholder="e.g., +8801712345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <FormInput
            label="Store Address / City"
            placeholder="e.g., House 12, Road 4, Dhanmondi, Dhaka"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          <FormTextarea
            label="Store Description"
            placeholder="Describe your store, pets, or products..."
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink">
              Store Logo (Optional)
            </label>
            <FileUpload
              accept="image/*"
              value={logoFile}
              onChange={(file) => setLogoFile(file as File | null)}
            />
          </div>

          <div className="flex justify-end">
            <PrimaryButton
              type="submit"
              variant="primary"
              size="md"
              disabled={isCreating}
              leftIcon={<Store className="size-4" />}
            >
              {isCreating ? "Creating..." : "Create Store"}
            </PrimaryButton>
          </div>
        </form>
      </AnimatedContainer>
    </div>
  );
}
