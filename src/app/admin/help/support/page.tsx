"use client";

import React, { useState } from "react";
import {
  Ticket,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Send,
  X,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import { StatsCard } from "@/components/common/StatsCard";
import PrimaryButton from "@/components/common/PrimaryButton";
import {
  useGetAdminSupportStatsQuery,
  useGetAdminSupportTicketsQuery,
  useGetSupportTicketByIdQuery,
  useReplyAdminSupportTicketMutation,
  useUpdateAdminSupportTicketMutation,
} from "@/store/Api/Support/supportApi";
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/store/Api/Support/support.types";

const STATUS_BADGE: Record<TicketStatus, string> = {
  OPEN: "bg-coral/10 text-coral border-coral/20",
  IN_PROGRESS: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  RESOLVED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  CLOSED: "bg-surface-muted text-ink-muted border-border-peach/50",
};

const PRIORITY_BADGE: Record<TicketPriority, string> = {
  LOW: "bg-surface-muted text-ink-muted",
  MEDIUM: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  HIGH: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

export default function AdminSupportPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "">("");
  const [categoryFilter, setCategoryFilter] = useState<TicketCategory | "">("");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const { data: stats } = useGetAdminSupportStatsQuery();
  const { data: tickets = [], isLoading } = useGetAdminSupportTicketsQuery({
    search: search.trim() || undefined,
    status: statusFilter,
    priority: priorityFilter,
    category: categoryFilter,
  });
  const { data: activeTicket, isLoading: loadingThread } = useGetSupportTicketByIdQuery(
    selectedTicketId ?? "",
    { skip: !selectedTicketId }
  );

  const [updateTicket, { isLoading: updating }] = useUpdateAdminSupportTicketMutation();
  const [replyAdmin, { isLoading: replying }] = useReplyAdminSupportTicketMutation();

  const handleUpdate = async (
    id: string,
    payload: { status?: TicketStatus; priority?: TicketPriority }
  ) => {
    try {
      await updateTicket({ id, ...payload }).unwrap();
      toast.success("Ticket updated");
    } catch {
      toast.error("Failed to update ticket");
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !replyText.trim()) return;
    try {
      await replyAdmin({ id: selectedTicketId, message: replyText.trim() }).unwrap();
      setReplyText("");
      toast.success("Reply sent to user");
    } catch {
      toast.error("Failed to send reply");
    }
  };

  return (
    <div className="w-full space-y-6 font-quicksand">
      <AnimatedContainer delay={0.05}>
        <div className="flex flex-col gap-6 p-6 sm:p-8 rounded-lg w-full bg-card border border-border-peach shadow-xs">
          {/* Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
            <StatsCard
              title="Open Tickets"
              value={stats?.open ?? 0}
              trendText="Awaiting response"
              trendType="neutral"
              icon={<AlertCircle className="w-5 h-5 text-coral" />}
            />
            <StatsCard
              title="In Progress"
              value={stats?.inProgress ?? 0}
              trendText="Active conversations"
              trendType="neutral"
              icon={<Clock className="w-5 h-5 text-coral" />}
            />
            <StatsCard
              title="Resolved"
              value={stats?.resolved ?? 0}
              trendText="Completed tickets"
              trendType="positive"
              icon={<CheckCircle2 className="w-5 h-5 text-coral" />}
            />
            <StatsCard
              title="Total Tickets"
              value={stats?.total ?? 0}
              trendText="All-time support"
              trendType="positive"
              icon={<Ticket className="w-5 h-5 text-coral" />}
            />
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="size-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticket #, subject, user name or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border-peach/70 bg-surface-soft/50 text-sm text-ink focus:outline-none focus:border-coral"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as TicketStatus | "")}
                className="px-3 py-2.5 rounded-xl border border-border-peach/70 bg-surface-soft/50 text-xs font-bold text-ink focus:outline-none focus:border-coral"
              >
                <option value="">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as TicketPriority | "")}
                className="px-3 py-2.5 rounded-xl border border-border-peach/70 bg-surface-soft/50 text-xs font-bold text-ink focus:outline-none focus:border-coral"
              >
                <option value="">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as TicketCategory | "")}
                className="px-3 py-2.5 rounded-xl border border-border-peach/70 bg-surface-soft/50 text-xs font-bold text-ink focus:outline-none focus:border-coral"
              >
                <option value="">All Categories</option>
                <option value="GENERAL">General</option>
                <option value="ACCOUNT">Account</option>
                <option value="GUIDES">Guides</option>
                <option value="MARKETPLACE">Marketplace</option>
                <option value="BUG">Bug</option>
              </select>
            </div>
          </div>

          {/* Tickets Table */}
          <div className="w-full overflow-x-auto rounded-xl border border-border-peach/60">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-coral text-white text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Ticket #</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Messages</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-peach/40 text-sm bg-card">
                {isLoading ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-ink-muted">
                      Loading support tickets...
                    </td>
                  </tr>
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-ink-muted">
                      No support tickets match your filters.
                    </td>
                  </tr>
                ) : (
                  tickets.map((t) => (
                    <tr key={t.id} className="hover:bg-surface-muted/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-coral whitespace-nowrap">
                        {t.ticketNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-ink text-xs">
                            {t.user?.name || "Unknown"}
                          </span>
                          <span className="text-[11px] text-ink-muted">{t.user?.email}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-semibold text-ink max-w-xs truncate">
                        {t.subject}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-ink-muted">
                        {t.category}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${PRIORITY_BADGE[t.priority]}`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE[t.status]}`}
                        >
                          {t.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs font-bold text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="size-3.5 text-coral" />
                          {t._count?.messages ?? 1}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-ink-muted whitespace-nowrap">
                        {new Date(t.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTicketId(t.id)}
                          className="px-3 py-1.5 rounded-lg bg-coral/10 text-coral hover:bg-coral hover:text-white text-xs font-bold transition-colors"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </AnimatedContainer>

      {/* Admin Ticket Detail Modal */}
      {selectedTicketId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border-peach rounded-2xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-border-peach/50">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-coral">
                    {activeTicket?.ticketNumber || "..."}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {activeTicket?.user?.name} ({activeTicket?.user?.email})
                  </span>
                </div>
                <h3 className="text-base font-bold text-ink truncate mt-0.5">
                  {activeTicket?.subject || "Loading ticket..."}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {activeTicket && (
                  <>
                    <select
                      disabled={updating}
                      value={activeTicket.status}
                      onChange={(e) =>
                        handleUpdate(activeTicket.id, {
                          status: e.target.value as TicketStatus,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-border-peach bg-surface-soft text-xs font-bold text-ink focus:outline-none focus:border-coral"
                    >
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="RESOLVED">Resolved</option>
                      <option value="CLOSED">Closed</option>
                    </select>

                    <select
                      disabled={updating}
                      value={activeTicket.priority}
                      onChange={(e) =>
                        handleUpdate(activeTicket.id, {
                          priority: e.target.value as TicketPriority,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-border-peach bg-surface-soft text-xs font-bold text-ink focus:outline-none focus:border-coral"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedTicketId(null)}
                  className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAF9F8] dark:bg-surface-muted/20">
              {loadingThread ? (
                <div className="py-8 text-center text-sm text-ink-muted">
                  Loading conversation...
                </div>
              ) : (
                activeTicket?.messages?.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col max-w-[85%] rounded-xl p-3.5 text-sm ${
                      m.isAdminReply
                        ? "self-end ml-auto bg-coral text-white"
                        : "self-start bg-card border border-border-peach/60 text-ink"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] font-bold opacity-80 mb-1">
                      <span>
                        {m.isAdminReply
                          ? `${m.sender?.name || "Admin"} (Support)`
                          : m.sender?.name || "User"}
                      </span>
                      <span>•</span>
                      <span>{new Date(m.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReply}
              className="p-4 border-t border-border-peach/50 flex items-center gap-2.5 bg-card"
            >
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write an official support reply..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-border-peach/60 bg-[#FAF9F8] dark:bg-surface-muted/30 text-sm text-ink focus:outline-none focus:border-coral"
              />
              <PrimaryButton
                type="submit"
                disabled={replying || !replyText.trim()}
                className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5"
              >
                <Send className="size-4" />
                {replying ? "Sending" : "Send Reply"}
              </PrimaryButton>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
