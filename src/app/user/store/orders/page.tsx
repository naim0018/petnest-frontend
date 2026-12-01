"use client";

import React, { useState } from "react";
import { ShoppingBag, Package, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import StoreLockGuard from "@/components/marketplace/StoreLockGuard";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import {
  useGetMyStoreOrdersQuery,
  useUpdateStoreOrderStatusMutation,
} from "@/store/Api/Marketplace/marketplace.api";
import type { OrderStatus, StoreOrder } from "@/store/Api/Marketplace/marketplace.types";

const ORDER_STATUSES: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function UserStoreOrdersPage() {
  const { data: ordersResponse, isLoading } = useGetMyStoreOrdersQuery();
  const [updateOrderStatus] = useUpdateStoreOrderStatusMutation();
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const orders: StoreOrder[] = ordersResponse?.data || [];
  const filteredOrders =
    statusFilter === "ALL"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    try {
      await updateOrderStatus({ id, status }).unwrap();
      toast.success(`Order status updated to ${status}`);
    } catch {
      toast.error("Failed to update order status");
    }
  };

  return (
    <StoreLockGuard>
      <div className="w-full space-y-4 font-quicksand">
        <AnimatedContainer className="rounded-lg border border-border-peach bg-card p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-peach pb-3">
            <div className="flex items-center gap-2">
              <ShoppingBag className="size-5 text-coral" />
              <h2 className="text-base font-bold text-ink">Store Orders</h2>
            </div>

            <select
              aria-label="Filter orders by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface-muted border border-border-peach text-ink text-xs font-semibold py-1.5 px-3 rounded-md focus:outline-none focus:border-coral"
            >
              <option value="ALL">All Orders</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <div className="py-10 text-center text-xs text-ink-muted">
              Loading store orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Package className="size-8 text-ink-muted/50 mx-auto" />
              <p className="text-sm font-bold text-ink">No orders yet</p>
              <p className="text-xs text-ink-muted">
                Orders placed for your store items will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-md border border-border-peach/70 bg-surface-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-coral">
                        #{order.orderNumber}
                      </span>
                      <span className="text-sm font-bold text-ink">
                        {order.itemTitle}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-surface-muted text-ink-muted">
                        x{order.quantity}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                      <span className="font-semibold text-ink">
                        {order.buyerName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="size-3 text-coral" />
                        {order.buyerPhone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3 text-coral" />
                        {order.shippingAddress}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-bold text-ink">
                      ৳{Number(order.totalAmount).toLocaleString()}
                    </span>
                    <select
                      aria-label={`Update status for order ${order.orderNumber}`}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                      className="bg-card border border-border-peach text-ink text-xs font-bold py-1.5 px-2.5 rounded-md focus:outline-none focus:border-coral"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AnimatedContainer>
      </div>
    </StoreLockGuard>
  );
}
