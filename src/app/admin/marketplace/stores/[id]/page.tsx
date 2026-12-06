"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import PrimaryButton from "@/components/common/PrimaryButton";
import Avatar from "@/components/common/Avatar";
import { useHeaderAction } from "@/context/HeaderActionContext";
import {
  useGetAdminStoreByIdQuery,
  useUpdateAdminStoreStatusMutation,
  useUpdateAdminStoreVerificationMutation,
  useReviewAdminStoreChangesMutation,
} from "@/store/Api/Marketplace/marketplace.api";
import { toast } from "sonner";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Package,
  Phone,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const storeStatusStyles: Record<string, { label: string; className: string }> = {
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

const verificationStatusStyles: Record<
  string,
  { label: string; className: string }
> = {
  VERIFIED: {
    label: "Verified Seller",
    className: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400",
  },
  PENDING: {
    label: "Pending Manual Review",
    className:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  },
  REJECTED: {
    label: "Verification Rejected",
    className:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400",
  },
  UNVERIFIED: {
    label: "Not Verified",
    className: "bg-surface-muted text-ink-muted",
  },
};

function isPdfUrl(url?: string | null) {
  return Boolean(url && url.toLowerCase().split("?")[0].endsWith(".pdf"));
}

export default function AdminStoreDetailsPage() {
  const params = useParams<{ id: string }>();
  const storeId = params?.id;
  const { setHeaderAction } = useHeaderAction();

  const { data: response, isLoading, isError } = useGetAdminStoreByIdQuery(
    storeId,
    { skip: !storeId }
  );
  const [updateStoreStatus, { isLoading: isUpdatingStatus }] =
    useUpdateAdminStoreStatusMutation();
  const [updateStoreVerification, { isLoading: isUpdatingVerification }] =
    useUpdateAdminStoreVerificationMutation();
  const [reviewStoreChanges, { isLoading: isReviewingChanges }] =
    useReviewAdminStoreChangesMutation();

  const [showStoreReject, setShowStoreReject] = useState(false);
  const [storeRejectionReason, setStoreRejectionReason] = useState("");
  const [showVerifyReject, setShowVerifyReject] = useState(false);
  const [verifyRejectionReason, setVerifyRejectionReason] = useState("");
  const [showChangesReject, setShowChangesReject] = useState(false);
  const [changesRejectionReason, setChangesRejectionReason] = useState("");

  useEffect(() => {
    setHeaderAction(
      <Link href="/admin/marketplace/stores">
        <PrimaryButton
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft className="size-4" />}
        >
          Back to Stores
        </PrimaryButton>
      </Link>
    );
    return () => setHeaderAction(null);
  }, [setHeaderAction]);

  const store = response?.data ?? response;

  const handleStoreStatus = async (status: "APPROVED" | "REJECTED") => {
    if (!storeId) return;
    try {
      await updateStoreStatus({
        id: storeId,
        status,
        rejectionReason:
          status === "REJECTED" ? storeRejectionReason : undefined,
      }).unwrap();
      toast.success(
        status === "APPROVED" ? "Store approved." : "Store rejected."
      );
      setShowStoreReject(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update store status.");
    }
  };

  const handleVerificationDecision = async (
    verificationStatus: "VERIFIED" | "REJECTED"
  ) => {
    if (!storeId) return;
    try {
      await updateStoreVerification({
        id: storeId,
        verificationStatus,
        rejectionReason:
          verificationStatus === "REJECTED" ? verifyRejectionReason : undefined,
      }).unwrap();
      toast.success(
        verificationStatus === "VERIFIED"
          ? "Seller verified badge granted."
          : "Verification rejected."
      );
      setShowVerifyReject(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update verification.");
    }
  };

  const handleChangesDecision = async (decision: "APPROVE" | "REJECT") => {
    if (!storeId) return;
    try {
      await reviewStoreChanges({
        id: storeId,
        decision,
        rejectionReason:
          decision === "REJECT" ? changesRejectionReason : undefined,
      }).unwrap();
      toast.success(
        decision === "APPROVE"
          ? "Store changes approved and published."
          : "Store changes rejected."
      );
      setShowChangesReject(false);
      setChangesRejectionReason("");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to review store changes.");
    }
  };

  if (isLoading) {
    return (
      <div className="w-full space-y-4 animate-pulse">
        <div className="h-44 rounded-xl bg-card border border-border-peach" />
        <div className="h-64 rounded-xl bg-card border border-border-peach" />
      </div>
    );
  }

  if (isError || !store?.id) {
    return (
      <div className="w-full rounded-xl border border-border-peach bg-card p-8 text-center space-y-3">
        <ShieldAlert className="size-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-ink font-quicksand">
          Store Not Found
        </h2>
        <p className="text-sm text-ink-muted">
          The requested store could not be loaded.
        </p>
      </div>
    );
  }

  const sStatus = storeStatusStyles[store.status] ?? storeStatusStyles.PENDING;
  const vKey = store.verificationStatus ?? "UNVERIFIED";
  const vStatus =
    verificationStatusStyles[vKey] ?? verificationStatusStyles.UNVERIFIED;
  const hasDocs = Boolean(
    store.nidNumber ||
      store.nidFrontUrl ||
      store.nidBackUrl ||
      store.tinNumber ||
      store.tinCertificateUrl
  );

  return (
    <div className="w-full space-y-6 font-quicksand">
      {/* Store Overview & Approval Card */}
      <AnimatedContainer className="w-full rounded-xl border border-border-peach bg-card p-6 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border-peach">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar
              src={store.logo || undefined}
              name={store.name}
              alt={store.name}
              size="lg"
              ring="solid"
            />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-ink truncate">
                  {store.name}
                </h1>
                {vKey === "VERIFIED" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400">
                    <BadgeCheck className="size-3.5" />
                    Verified Seller
                  </span>
                )}
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${sStatus.className}`}
                >
                  {sStatus.label}
                </span>
              </div>
              <p className="text-xs text-ink-muted">/{store.slug}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {store.status !== "REJECTED" && (
              <PrimaryButton
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdatingStatus}
                leftIcon={<XCircle className="size-4" />}
                onClick={() => setShowStoreReject((prev) => !prev)}
              >
                Reject Store
              </PrimaryButton>
            )}
            {store.status !== "APPROVED" && (
              <PrimaryButton
                variant="primary"
                size="sm"
                disabled={isUpdatingStatus}
                leftIcon={<CheckCircle2 className="size-4" />}
                onClick={() => handleStoreStatus("APPROVED")}
              >
                Approve Store
              </PrimaryButton>
            )}
          </div>
        </div>

        {showStoreReject && (
          <div className="p-4 rounded-xl bg-surface-soft border border-border-peach space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink">
              Store Rejection Reason
            </label>
            <textarea
              rows={3}
              value={storeRejectionReason}
              onChange={(e) => setStoreRejectionReason(e.target.value)}
              placeholder="Explain why this store application is rejected..."
              className="w-full rounded-lg border border-border-peach bg-card px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-coral/30"
            />
            <div className="flex justify-end gap-2">
              <PrimaryButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowStoreReject(false)}
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="primary"
                size="sm"
                disabled={isUpdatingStatus}
                onClick={() => handleStoreStatus("REJECTED")}
              >
                Confirm Reject
              </PrimaryButton>
            </div>
          </div>
        )}

        {store.status === "REJECTED" && store.rejectionReason && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
            <p className="text-xs font-bold text-rose-700 dark:text-rose-400 mb-0.5">
              Store Rejection Reason
            </p>
            <p className="text-xs text-rose-700/90 dark:text-rose-300">
              {store.rejectionReason}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                Store Description
              </h3>
              <p className="text-sm text-ink leading-relaxed bg-surface-soft p-4 rounded-xl border border-border-peach/60">
                {store.description || "No description provided."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                  <Phone className="size-3.5 text-coral" />
                  <span>Contact Phone</span>
                </div>
                <p className="text-sm font-semibold text-ink">{store.phone}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                  <Package className="size-3.5 text-coral" />
                  <span>Total Orders</span>
                </div>
                <p className="text-sm font-semibold text-ink">
                  {store.ordersCount ?? 0} orders
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                  <Calendar className="size-3.5 text-coral" />
                  <span>Created</span>
                </div>
                <p className="text-sm font-semibold text-ink">
                  {new Date(store.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
              <div className="flex items-center gap-1.5 text-xs text-ink-muted mb-1">
                <MapPin className="size-3.5 text-coral" />
                <span>Store Address</span>
              </div>
              <p className="text-sm font-semibold text-ink">{store.address}</p>
            </div>
          </div>

          <div className="space-y-4">
            {store.logo && (
              <div className="w-full h-44 rounded-xl border border-border-peach bg-surface-soft flex items-center justify-center overflow-hidden p-3">
                <img
                  src={store.logo}
                  alt={store.name}
                  className="max-h-full max-w-full object-contain rounded-lg"
                />
              </div>
            )}

            <div className="p-4 rounded-xl bg-surface-soft border border-border-peach/60 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Store Owner
              </h3>
              <div className="flex items-center gap-3">
                <Avatar
                  name={store.owner?.name || "Owner"}
                  alt={store.owner?.name || "Owner"}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">
                    {store.owner?.name || "Unknown Owner"}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <Mail className="size-3" />
                    <span className="truncate">
                      {store.owner?.email || "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AnimatedContainer>

      {/* Pending Store Changes Review Card */}
      {store.pendingChanges && (
        <AnimatedContainer
          delay={0.03}
          className="w-full rounded-xl border border-amber-300/70 dark:border-amber-800 bg-card p-6 shadow-xs space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-peach">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink">
                  Pending Store Changes Review
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                  Pending Edit
                </span>
              </div>
              <p className="text-xs text-ink-muted mt-0.5">
                Compare current live values with proposed updates. Changes will only go live after approval.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PrimaryButton
                type="button"
                variant="outline"
                size="sm"
                disabled={isReviewingChanges}
                leftIcon={<XCircle className="size-4" />}
                onClick={() => setShowChangesReject((prev) => !prev)}
              >
                Reject Changes
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="primary"
                size="sm"
                disabled={isReviewingChanges}
                leftIcon={<CheckCircle2 className="size-4" />}
                onClick={() => handleChangesDecision("APPROVE")}
              >
                Approve Changes
              </PrimaryButton>
            </div>
          </div>

          {showChangesReject && (
            <div className="p-4 rounded-xl bg-surface-soft border border-border-peach space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-ink">
                Changes Rejection Reason
              </label>
              <textarea
                rows={3}
                value={changesRejectionReason}
                onChange={(e) => setChangesRejectionReason(e.target.value)}
                placeholder="Explain why these store edits were rejected..."
                className="w-full rounded-lg border border-border-peach bg-card px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-coral/30"
              />
              <div className="flex justify-end gap-2">
                <PrimaryButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowChangesReject(false)}
                >
                  Cancel
                </PrimaryButton>
                <PrimaryButton
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={isReviewingChanges}
                  onClick={() => handleChangesDecision("REJECT")}
                >
                  Confirm Reject
                </PrimaryButton>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {[
              { label: "Store Name", current: store.name, proposed: store.pendingChanges.name },
              { label: "Contact Phone", current: store.phone, proposed: store.pendingChanges.phone },
              { label: "Store Address", current: store.address, proposed: store.pendingChanges.address },
              { label: "Description", current: store.description, proposed: store.pendingChanges.description },
            ].map((field) => {
              const changed = (field.current || "") !== (field.proposed || "");
              return (
                <div
                  key={field.label}
                  className={`p-3.5 rounded-xl border ${
                    changed
                      ? "bg-amber-50/40 dark:bg-amber-950/20 border-amber-300/60 dark:border-amber-800/60"
                      : "bg-surface-soft border-border-peach/60"
                  }`}
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                    {field.label} {changed && <span className="text-amber-600">(Changed)</span>}
                  </p>
                  <div className="space-y-1.5 text-xs">
                    <div>
                      <span className="text-ink-muted font-semibold">Current: </span>
                      <span className="text-ink">{field.current || "—"}</span>
                    </div>
                    <div>
                      <span className="text-ink-muted font-semibold">Proposed: </span>
                      <span className="text-ink font-semibold">{field.proposed || "—"}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {store.pendingChanges.logo && store.pendingChanges.logo !== store.logo && (
            <div className="p-3.5 rounded-xl bg-amber-50/40 dark:bg-amber-950/20 border border-amber-300/60 dark:border-amber-800/60 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                Proposed New Logo
              </p>
              <div className="h-32 w-48 rounded-lg border border-border-peach bg-card flex items-center justify-center p-2 overflow-hidden">
                <img
                  src={store.pendingChanges.logo}
                  alt="Proposed logo"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>
          )}
        </AnimatedContainer>
      )}

      {/* Manual NID & TIN Verification Review Card */}
      <AnimatedContainer
        delay={0.05}
        className="w-full rounded-xl border border-border-peach bg-card p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border-peach">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg bg-sky-500/10 text-sky-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink">
                  Seller Verification Badge (Manual NID & TIN)
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${vStatus.className}`}
                >
                  {vStatus.label}
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                Inspect submitted NID and TIN certificate before granting the
                Verified Seller badge.
              </p>
            </div>
          </div>

          {hasDocs && (
            <div className="flex flex-wrap items-center gap-2">
              {vKey !== "REJECTED" && (
                <PrimaryButton
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUpdatingVerification}
                  leftIcon={<XCircle className="size-4" />}
                  onClick={() => setShowVerifyReject((prev) => !prev)}
                >
                  Reject Verification
                </PrimaryButton>
              )}
              {vKey !== "VERIFIED" && (
                <PrimaryButton
                  variant="primary"
                  size="sm"
                  disabled={isUpdatingVerification}
                  leftIcon={<BadgeCheck className="size-4" />}
                  onClick={() => handleVerificationDecision("VERIFIED")}
                >
                  Grant Verified Badge
                </PrimaryButton>
              )}
            </div>
          )}
        </div>

        {showVerifyReject && (
          <div className="p-4 rounded-xl bg-surface-soft border border-border-peach space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-ink">
              Verification Rejection Reason
            </label>
            <textarea
              rows={3}
              value={verifyRejectionReason}
              onChange={(e) => setVerifyRejectionReason(e.target.value)}
              placeholder="e.g., NID photo is blurry or TIN certificate does not match..."
              className="w-full rounded-lg border border-border-peach bg-card px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-coral/30"
            />
            <div className="flex justify-end gap-2">
              <PrimaryButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowVerifyReject(false)}
              >
                Cancel
              </PrimaryButton>
              <PrimaryButton
                type="button"
                variant="primary"
                size="sm"
                disabled={isUpdatingVerification}
                onClick={() => handleVerificationDecision("REJECTED")}
              >
                Confirm Reject
              </PrimaryButton>
            </div>
          </div>
        )}

        {vKey === "REJECTED" && store.verificationRejectionReason && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900">
            <p className="text-xs font-bold text-rose-700 dark:text-rose-400 mb-0.5">
              Verification Rejection Reason
            </p>
            <p className="text-xs text-rose-700/90 dark:text-rose-300">
              {store.verificationRejectionReason}
            </p>
          </div>
        )}

        {!hasDocs ? (
          <div className="p-6 rounded-xl bg-surface-soft border border-dashed border-border-peach text-center text-sm text-ink-muted">
            Seller has not submitted NID or TIN verification documents yet.
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <p className="text-xs text-ink-muted mb-1">NID Number</p>
                <p className="text-sm font-bold text-ink font-mono">
                  {store.nidNumber || "—"}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-surface-soft border border-border-peach/60">
                <p className="text-xs text-ink-muted mb-1">TIN Number</p>
                <p className="text-sm font-bold text-ink font-mono">
                  {store.tinNumber || "—"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "NID Front", url: store.nidFrontUrl },
                { label: "NID Back", url: store.nidBackUrl },
                { label: "TIN Certificate", url: store.tinCertificateUrl },
              ].map((doc) => (
                <div
                  key={doc.label}
                  className="rounded-xl border border-border-peach bg-surface-soft overflow-hidden flex flex-col"
                >
                  <div className="px-3.5 py-2.5 border-b border-border-peach flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">
                      {doc.label}
                    </span>
                    {doc.url && (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-coral hover:underline"
                      >
                        Open
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                  <div className="h-48 flex items-center justify-center p-3 bg-card">
                    {!doc.url ? (
                      <span className="text-xs text-ink-muted">
                        Not uploaded
                      </span>
                    ) : isPdfUrl(doc.url) ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2 text-coral hover:underline"
                      >
                        <FileText className="size-10" />
                        <span className="text-xs font-semibold">
                          View PDF Document
                        </span>
                      </a>
                    ) : (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-full flex items-center justify-center"
                      >
                        <img
                          src={doc.url}
                          alt={doc.label}
                          className="max-h-full max-w-full object-contain rounded"
                        />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </AnimatedContainer>
    </div>
  );
}
