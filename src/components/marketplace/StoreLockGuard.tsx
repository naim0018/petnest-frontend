"use client";

import React from "react";
import Link from "next/link";
import { Lock, Clock, AlertCircle, Store, ArrowRight } from "lucide-react";
import { useGetMyStoreQuery } from "@/store/Api/Marketplace/marketplace.api";
import type { UserStore } from "@/store/Api/Marketplace/marketplace.types";

interface StoreLockGuardProps {
  children: React.ReactNode;
  pageTitle?: string;
}

export default function StoreLockGuard({ children }: StoreLockGuardProps) {
  const { data: storeResponse, isLoading } = useGetMyStoreQuery();
  const store: UserStore | null = storeResponse?.data || null;

  if (isLoading) {
    return (
      <div className="w-full min-h-[400px] flex items-center justify-center">
        <div className="animate-pulse text-xs font-semibold text-ink-muted">
          Checking store status...
        </div>
      </div>
    );
  }

  if (store?.status === "APPROVED") {
    return <>{children}</>;
  }

  const isPending = store?.status === "PENDING";
  const isRejected = store?.status === "REJECTED";

  return (
    <div className="relative w-full h-[calc(100vh-140px)] min-h-[520px] rounded-lg overflow-hidden">
      {/* Blurred underlying content */}
      <div
        aria-hidden="true"
        className="blur-sm pointer-events-none select-none opacity-45"
      >
        {children}
      </div>

      {/* Centered Lock Overlay */}
      <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-background/40 backdrop-blur-[2px]">
        <div className="w-full max-w-md rounded-lg border border-border-peach bg-card p-6 sm:p-7 shadow-lg text-center space-y-4 font-quicksand">
          <div className="mx-auto size-12 rounded-lg bg-coral/10 text-coral flex items-center justify-center">
            {isPending ? (
              <Clock className="size-6" />
            ) : isRejected ? (
              <AlertCircle className="size-6 text-rose-500" />
            ) : (
              <Lock className="size-6" />
            )}
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-ink">
              {isPending
                ? "Store Pending Approval"
                : isRejected
                ? "Store Application Rejected"
                : "Create Your Store First"}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              {isPending
                ? `Your store "${store?.name}" is currently under review by our admin team. Once approved, you'll unlock listing creation and order management.`
                : isRejected
                ? store?.rejectionReason ||
                  "Your store application was not approved. Please review your store details and contact support."
                : "You need an approved PetNest Store before you can create marketplace listings or manage customer orders."}
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/user/store"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-coral hover:bg-coral-dark text-white text-xs font-bold rounded-md shadow-xs transition-colors"
            >
              <Store className="size-4" />
              <span>{store ? "View Store Status" : "Create Store Now"}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
