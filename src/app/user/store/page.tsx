"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Store,
  Clock,
  CheckCircle2,
  AlertCircle,
  Phone,
  MapPin,
  PlusCircle,
  ShoppingBag,
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import PrimaryButton from "@/components/common/PrimaryButton";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import { FileUpload } from "@/components/common/DynamicForm/FormFields/FileUpload";
import {
  useGetMyStoreQuery,
  useCreateStoreMutation,
  useResubmitStoreMutation,
  useSubmitStoreChangesMutation,
  useSubmitStoreVerificationMutation,
} from "@/store/Api/Marketplace/marketplace.api";
import { useUploadMediaMutation } from "@/store/Api/Media/media.api";
import type { UserStore } from "@/store/Api/Marketplace/marketplace.types";

export default function UserStorePage() {
  const { data: storeResponse, isLoading } = useGetMyStoreQuery();
  const [createStore, { isLoading: isCreating }] = useCreateStoreMutation();
  const [resubmitStore, { isLoading: isResubmitting }] =
    useResubmitStoreMutation();
  const [submitStoreChanges, { isLoading: isSubmittingChanges }] =
    useSubmitStoreChangesMutation();
  const [submitVerification, { isLoading: isSubmittingVerification }] =
    useSubmitStoreVerificationMutation();
  const [uploadMedia] = useUploadMediaMutation();

  const [isEditingRejected, setIsEditingRejected] = useState(false);
  const [isEditingApproved, setIsEditingApproved] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const [nidNumber, setNidNumber] = useState("");
  const [tinNumber, setTinNumber] = useState("");
  const [nidFrontFile, setNidFrontFile] = useState<File | null>(null);
  const [nidBackFile, setNidBackFile] = useState<File | null>(null);
  const [tinCertFile, setTinCertFile] = useState<File | null>(null);
  const [isUploadingDocs, setIsUploadingDocs] = useState(false);

  const store: UserStore | null = storeResponse?.data || null;

  const openResubmitForm = () => {
    if (!store) return;
    setName(store.name || "");
    setPhone(store.phone || "");
    setAddress(store.address || "");
    setDescription(store.description || "");
    setLogoFile(null);
    setIsEditingRejected(true);
  };

  const openApprovedEditForm = () => {
    if (!store) return;
    setName(store.name || "");
    setPhone(store.phone || "");
    setAddress(store.address || "");
    setDescription(store.description || "");
    setLogoFile(null);
    setIsEditingApproved(true);
  };

  const handleSubmitChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !description.trim()) {
      toast.error("Please fill in all required store fields");
      return;
    }

    try {
      let logoUrl: string | undefined;
      if (logoFile) {
        logoUrl = await uploadDoc(logoFile);
      }

      await submitStoreChanges({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        description: description.trim(),
        logo: logoUrl,
      }).unwrap();

      toast.success(
        "Store changes submitted! They will go live once approved by an admin."
      );
      setIsEditingApproved(false);
      setLogoFile(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit store changes");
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
      if (logoFile) {
        logoUrl = await uploadDoc(logoFile);
      }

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

  const uploadDoc = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "marketplace");
    const res = await uploadMedia(fd).unwrap();
    if (!res?.data?.url) {
      throw new Error("Upload failed");
    }
    return res.data.url as string;
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !nidNumber.trim() ||
      !tinNumber.trim() ||
      !nidFrontFile ||
      !nidBackFile ||
      !tinCertFile
    ) {
      toast.error(
        "Please provide NID number, TIN number, NID front & back, and TIN certificate."
      );
      return;
    }

    try {
      setIsUploadingDocs(true);
      const [nidFrontUrl, nidBackUrl, tinCertificateUrl] = await Promise.all([
        uploadDoc(nidFrontFile),
        uploadDoc(nidBackFile),
        uploadDoc(tinCertFile),
      ]);

      await submitVerification({
        nidNumber: nidNumber.trim(),
        tinNumber: tinNumber.trim(),
        nidFrontUrl,
        nidBackUrl,
        tinCertificateUrl,
      }).unwrap();

      toast.success(
        "Verification documents submitted! Our team will review them manually."
      );
      setNidFrontFile(null);
      setNidBackFile(null);
      setTinCertFile(null);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit verification.");
    } finally {
      setIsUploadingDocs(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !description.trim()) {
      toast.error("Please fill in all required store fields");
      return;
    }

    try {
      let logoUrl: string | undefined;
      if (logoFile) {
        const fd = new FormData();
        fd.append("file", logoFile);
        fd.append("folder", "marketplace");
        const uploadRes = await uploadMedia(fd).unwrap();
        logoUrl = uploadRes?.data?.url;
      }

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

  if (isLoading) {
    return (
      <div className="w-full space-y-4 animate-pulse">
        <div className="h-48 rounded-lg bg-card border border-border-peach" />
      </div>
    );
  }

  if (store) {
    const isApproved = store.status === "APPROVED";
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
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-ink">{store.name}</h2>
                  {store.verificationStatus === "VERIFIED" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400">
                      <BadgeCheck className="size-3.5" />
                      Verified Seller
                    </span>
                  )}
                </div>
                <p className="text-xs text-ink-muted">@{store.slug}</p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold w-fit ${
                isApproved
                  ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                  : isPending
                  ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                  : isResubmitted
                  ? "bg-indigo-500/10 text-indigo-600 border border-indigo-500/20"
                  : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
              }`}
            >
              {isApproved ? (
                <CheckCircle2 className="size-3.5" />
              ) : isPending || isResubmitted ? (
                <Clock className="size-3.5" />
              ) : (
                <AlertCircle className="size-3.5" />
              )}
              <span>
                {isApproved
                  ? "Approved Store"
                  : isPending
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

          {isApproved && (
            <div className="space-y-4 pt-2">
              {store.pendingChanges ? (
                <div className="p-4 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300 space-y-1.5">
                  <p className="font-bold flex items-center gap-1.5">
                    <Clock className="size-3.5" />
                    Pending Store Changes Under Review
                  </p>
                  <p>
                    Your requested updates will not appear publicly until approved by an admin.
                  </p>
                  <div className="pt-1 text-[11px] opacity-90 space-y-0.5">
                    <p><strong>Proposed Name:</strong> {store.pendingChanges.name}</p>
                    <p><strong>Proposed Phone:</strong> {store.pendingChanges.phone}</p>
                    <p><strong>Proposed Address:</strong> {store.pendingChanges.address}</p>
                    <p><strong>Proposed Description:</strong> {store.pendingChanges.description}</p>
                  </div>
                </div>
              ) : (
                store.pendingChangesRejectionReason && (
                  <div className="p-3.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-300">
                    Previous edit request rejected: {store.pendingChangesRejectionReason}
                  </div>
                )
              )}

              {!isEditingApproved ? (
                <div className="flex justify-end">
                  <PrimaryButton
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={Boolean(store.pendingChanges)}
                    leftIcon={<Pencil className="size-4" />}
                    onClick={openApprovedEditForm}
                  >
                    {store.pendingChanges ? "Changes Pending Review" : "Edit Store"}
                  </PrimaryButton>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitChanges}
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
                      onClick={() => setIsEditingApproved(false)}
                    >
                      Cancel
                    </PrimaryButton>
                    <PrimaryButton
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={isSubmittingChanges}
                      leftIcon={<Store className="size-4" />}
                    >
                      {isSubmittingChanges ? "Submitting..." : "Submit Changes"}
                    </PrimaryButton>
                  </div>
                </form>
              )}
            </div>
          )}
        </AnimatedContainer>

        {isApproved && (
          <AnimatedContainer className="rounded-lg border border-border-peach bg-card p-5 sm:p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-peach pb-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-lg bg-sky-500/10 text-sky-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink">
                    Seller Verification Badge
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Verify your store with your NID and TIN certificate to earn a Verified Seller badge.
                  </p>
                </div>
              </div>

              {store.verificationStatus === "VERIFIED" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 w-fit">
                  <BadgeCheck className="size-4" />
                  Verified
                </span>
              )}
              {store.verificationStatus === "PENDING" && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20 w-fit">
                  <Clock className="size-3.5" />
                  Under Manual Review
                </span>
              )}
            </div>

            {store.verificationStatus === "VERIFIED" ? (
              <div className="p-4 rounded-md bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900 text-xs text-sky-800 dark:text-sky-300">
                Your store is manually verified and displays the Verified Seller badge.
                {store.verifiedAt && (
                  <span>
                    {" "}
                    Verified on{" "}
                    {new Date(store.verifiedAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                    .
                  </span>
                )}
              </div>
            ) : store.verificationStatus === "PENDING" ? (
              <div className="p-4 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300 space-y-1">
                <p className="font-bold">Documents submitted for manual review.</p>
                <p>
                  NID: <span className="font-mono">{store.nidNumber}</span> · TIN:{" "}
                  <span className="font-mono">{store.tinNumber}</span>
                </p>
              </div>
            ) : (
              <form onSubmit={handleVerificationSubmit} className="space-y-4">
                {store.verificationStatus === "REJECTED" &&
                  store.verificationRejectionReason && (
                    <div className="p-3.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-300">
                      Previous submission rejected:{" "}
                      {store.verificationRejectionReason}
                    </div>
                  )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormInput
                    label="NID Number"
                    required
                    placeholder="Enter your National ID number"
                    value={nidNumber}
                    onChange={(e) => setNidNumber(e.target.value)}
                  />
                  <FormInput
                    label="TIN Number"
                    required
                    placeholder="Enter your 12-digit TIN number"
                    value={tinNumber}
                    onChange={(e) => setTinNumber(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-ink">
                      NID Front *
                    </label>
                    <FileUpload
                      accept="image/*"
                      value={nidFrontFile}
                      onChange={(f) => setNidFrontFile(f as File | null)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-ink">
                      NID Back *
                    </label>
                    <FileUpload
                      accept="image/*"
                      value={nidBackFile}
                      onChange={(f) => setNidBackFile(f as File | null)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-ink">
                      TIN Certificate (Image / PDF) *
                    </label>
                    <FileUpload
                      accept="image/*,application/pdf"
                      value={tinCertFile}
                      onChange={(f) => setTinCertFile(f as File | null)}
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <PrimaryButton
                    variant="primary"
                    size="sm"
                    type="submit"
                    disabled={isUploadingDocs || isSubmittingVerification}
                    leftIcon={<BadgeCheck className="size-4" />}
                  >
                    {isUploadingDocs || isSubmittingVerification
                      ? "Submitting..."
                      : store.verificationStatus === "REJECTED"
                      ? "Resubmit Verification"
                      : "Submit for Verification"}
                  </PrimaryButton>
                </div>
              </form>
            )}
          </AnimatedContainer>
        )}
      </div>
    );
  }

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
            placeholder="Describe what your store offers (pet food, accessories, ethical pets, etc.)..."
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-ink block">
              Store Logo (Optional)
            </label>
            <FileUpload
              value={logoFile}
              onChange={(val) => {
                if (!val) setLogoFile(null);
                else if (Array.isArray(val)) setLogoFile(val[0]);
                else setLogoFile(val as File);
              }}
              accept="image/*"
            />
          </div>

          <div className="flex justify-end pt-2">
            <PrimaryButton
              type="submit"
              variant="primary"
              size="md"
              leftIcon={<Store className="size-4" />}
              disabled={isCreating}
            >
              {isCreating ? "Submitting..." : "Create Store"}
            </PrimaryButton>
          </div>
        </form>
      </AnimatedContainer>
    </div>
  );
}
