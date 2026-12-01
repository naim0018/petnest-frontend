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
} from "@/store/Api/Marketplace/marketplace.api";
import { useUploadMediaMutation } from "@/store/Api/Media/media.api";
import type { UserStore } from "@/store/Api/Marketplace/marketplace.types";

export default function UserStorePage() {
  const { data: storeResponse, isLoading } = useGetMyStoreQuery();
  const [createStore, { isLoading: isCreating }] = useCreateStoreMutation();
  const [uploadMedia] = useUploadMediaMutation();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);

  const store: UserStore | null = storeResponse?.data || null;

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
                isApproved
                  ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                  : isPending
                  ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                  : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
              }`}
            >
              {isApproved ? (
                <CheckCircle2 className="size-3.5" />
              ) : isPending ? (
                <Clock className="size-3.5" />
              ) : (
                <AlertCircle className="size-3.5" />
              )}
              <span>
                {isApproved
                  ? "Approved Store"
                  : isPending
                  ? "Pending Approval"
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

          {isPending && (
            <div className="p-4 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs text-amber-700 dark:text-amber-300">
              Your store application is under review. Once approved by an admin, you will be able to create listings and manage orders.
            </div>
          )}

          {store.status === "REJECTED" && store.rejectionReason && (
            <div className="p-4 rounded-md bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-300">
              Reason: {store.rejectionReason}
            </div>
          )}

          {isApproved && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/user/store/create-listing"
                className="inline-flex items-center gap-2 px-4 py-2 bg-coral hover:bg-coral-dark text-white text-xs font-bold rounded-md transition-colors"
              >
                <PlusCircle className="size-4" />
                <span>Create Listing</span>
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href="/user/store/orders"
                className="inline-flex items-center gap-2 px-4 py-2 bg-surface-muted hover:bg-border-peach/40 text-ink text-xs font-bold rounded-md border border-border-peach transition-colors"
              >
                <ShoppingBag className="size-4 text-coral" />
                <span>View Orders</span>
              </Link>
            </div>
          )}
        </AnimatedContainer>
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
