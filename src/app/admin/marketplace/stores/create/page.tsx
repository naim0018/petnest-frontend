"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Store } from "lucide-react";
import { toast } from "sonner";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import PrimaryButton from "@/components/common/PrimaryButton";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import { FileUpload } from "@/components/common/DynamicForm/FormFields/FileUpload";
import { useHeaderAction } from "@/context/HeaderActionContext";
import { useAdminCreateStoreMutation } from "@/store/Api/Marketplace/marketplace.api";
import { useUploadMediaMutation } from "@/store/Api/Media/media.api";

export default function CreatePartnerStorePage() {
  const router = useRouter();
  const { setHeaderAction } = useHeaderAction();
  const [adminCreateStore, { isLoading: isCreating }] =
    useAdminCreateStoreMutation();
  const [uploadMedia, { isLoading: isUploading }] = useUploadMediaMutation();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [userId, setUserId] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim() || !description.trim()) {
      toast.error("Please fill in all required store fields.");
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

      await adminCreateStore({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        description: description.trim(),
        logo: logoUrl,
        userId: userId.trim() || undefined,
      }).unwrap();

      toast.success("Partner store created and approved.");
      router.push("/admin/marketplace/stores");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to create partner store.");
    }
  };

  const isSubmitting = isCreating || isUploading;

  return (
    <div className="w-full space-y-6 font-quicksand">
      <AnimatedContainer className="w-full rounded-xl border border-border-peach bg-card p-6 shadow-xs">
        <div className="flex items-center gap-3 pb-5 mb-6 border-b border-border-peach">
          <div className="size-10 rounded-lg bg-coral/10 text-coral flex items-center justify-center shrink-0">
            <Store className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-ink">Add Partner Store</h2>
            <p className="text-xs text-ink-muted">
              Create an immediately approved partner store on PetNest.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="w-full space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Store Name"
              required
              placeholder="e.g., Willow Creek Kennels"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <FormInput
              label="Contact Phone"
              required
              placeholder="e.g., +8801712345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              label="Store Address / City"
              required
              placeholder="e.g., House 12, Road 4, Dhanmondi, Dhaka"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <FormInput
              label="Owner User ID (Optional)"
              placeholder="Leave blank to assign to your admin account"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>

          <FormTextarea
            label="Store Description"
            required
            rows={4}
            placeholder="Describe the store's products, breeds, or services..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link href="/admin/marketplace/stores">
              <PrimaryButton variant="outline" size="md" type="button">
                Cancel
              </PrimaryButton>
            </Link>
            <PrimaryButton
              variant="primary"
              size="md"
              type="submit"
              disabled={isSubmitting}
              leftIcon={<Store className="size-4" />}
            >
              {isSubmitting ? "Creating..." : "Create Partner Store"}
            </PrimaryButton>
          </div>
        </form>
      </AnimatedContainer>
    </div>
  );
}
