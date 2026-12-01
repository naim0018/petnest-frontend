"use client";

import StoreLockGuard from "@/components/marketplace/StoreLockGuard";
import MarketplaceCreateListingForm from "@/components/marketplace/MarketplaceCreateListingForm";
import { useGetMyStoreQuery } from "@/store/Api/Marketplace/marketplace.api";

export default function UserStoreCreateListingPage() {
  const { data: storeResponse } = useGetMyStoreQuery();
  const storeName = storeResponse?.data?.name;

  return (
    <StoreLockGuard>
      <MarketplaceCreateListingForm mode="store" storeName={storeName} />
    </StoreLockGuard>
  );
}
