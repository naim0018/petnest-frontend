"use client";

import React, { useState } from "react";
import {
  Headphones,
  Mail,
  MessageCircle,
  HelpCircle,
  Send,
  ChevronDown,
  Ticket,
  Clock,
  X,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import AnimatedContainer from "@/components/common/AnimatedContainer";
import PrimaryButton from "@/components/common/PrimaryButton";
import FormSelect from "@/components/common/FormSelect";
import { FormInput } from "@/components/common/FormInput";
import { FormTextarea } from "@/components/common/FormTextarea";
import {
  useCreateSupportTicketMutation,
  useGetMySupportTicketsQuery,
  useGetSupportTicketByIdQuery,
  useReplySupportTicketMutation,
} from "@/store/Api/Support/supportApi";
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "@/store/Api/Support/support.types";

const FAQS = [
  {
    q: "How do I bookmark a pet care guide?",
    a: "Open any guide or click the bookmark icon on a guide card. All saved guides appear in your Bookmarked Guides page.",
  },
  {
    q: "How can I update my profile or password?",
    a: "Go to Settings in your dashboard sidebar to update your name, bio, location, avatar, or password.",
  },
  {
    q: "How do I contact a vet or ask a question?",
    a: "Visit the Community section from Quick Actions or the main navigation to post questions and connect with pet experts.",
  },
];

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

export default function HelpSupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<TicketCategory>("GENERAL");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const { data: myTickets = [], isLoading: loadingTickets } = useGetMySupportTicketsQuery();
  const { data: activeTicket, isLoading: loadingThread } = useGetSupportTicketByIdQuery(
    selectedTicketId ?? "",
    { skip: !selectedTicketId }
  );

  const [createTicket, { isLoading: submitting }] = useCreateSupportTicketMutation();
  const [replyTicket, { isLoading: replying }] = useReplySupportTicketMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Please fill in both subject and message.");
      return;
    }
    try {
      await createTicket({
        subject: subject.trim(),
        message: message.trim(),
        category,
        priority,
      }).unwrap();
      setSubject("");
      setMessage("");
      setCategory("GENERAL");
      setPriority("MEDIUM");
      toast.success("Support ticket created! Our team will reply soon.");
    } catch {
      toast.error("Failed to submit support ticket. Please try again.");
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketId || !replyText.trim()) return;
    try {
      await replyTicket({ id: selectedTicketId, message: replyText.trim() }).unwrap();
      setReplyText("");
      toast.success("Reply sent!");
    } catch {
      toast.error("Failed to send reply.");
    }
  };

  return (
    <div className="w-full space-y-6 font-quicksand">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: FAQs */}
        <AnimatedContainer
          delay={0.05}
          className="lg:col-span-7 bg-card border border-border-peach/60 rounded-xl p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <HelpCircle className="size-5 text-coral" />
            <h2 className="text-lg font-extrabold text-ink tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-xl border border-border-peach/50 bg-[#FAF9F8] dark:bg-surface-muted/30 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-3 p-4 text-left"
                  >
                    <span className="text-sm font-bold text-ink">{faq.q}</span>
                    <ChevronDown
                      className={`size-4 text-ink-muted shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs sm:text-sm text-ink-muted leading-relaxed font-medium">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </AnimatedContainer>

        {/* Right: Contact Support Form */}
        <AnimatedContainer
          delay={0.1}
          className="lg:col-span-5 bg-card border border-border-peach/60 rounded-xl p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <Headphones className="size-5 text-coral" />
            <h2 className="text-lg font-extrabold text-ink tracking-tight">
              Contact Support
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <FormSelect
                label="Category"
                value={category}
                onChange={(val) => setCategory(val as TicketCategory)}
                options={[
                  { value: "GENERAL", label: "General" },
                  { value: "ACCOUNT", label: "Account" },
                  { value: "GUIDES", label: "Guides" },
                  { value: "MARKETPLACE", label: "Marketplace" },
                  { value: "BUG", label: "Bug Report" },
                ]}
              />
              <FormSelect
                label="Priority"
                value={priority}
                onChange={(val) => setPriority(val as TicketPriority)}
                options={[
                  { value: "LOW", label: "Low" },
                  { value: "MEDIUM", label: "Medium" },
                  { value: "HIGH", label: "High" },
                ]}
              />
            </div>

            <FormInput
              label="Subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Issue with saved guides"
            />

            <FormTextarea
              label="Message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how we can help..."
            />

            <PrimaryButton
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-bold flex items-center justify-center gap-2"
            >
              <Send className="size-4" />
              {submitting ? "Sending..." : "Send Message"}
            </PrimaryButton>
          </form>

          <div className="pt-3 border-t border-border-peach/40 flex items-center justify-between text-xs text-ink-muted font-medium">
            <span className="flex items-center gap-1.5">
              <Headphones className="size-3.5 text-coral" />
              In-Site Support
            </span>
            <span className="flex items-center gap-1.5">
              <MessageCircle className="size-3.5 text-coral" />
              Avg. reply: &lt; 24h
            </span>
          </div>
        </AnimatedContainer>
      </div>

      {/* My Support Tickets */}
      <AnimatedContainer
        delay={0.15}
        className="w-full bg-card border border-border-peach/60 rounded-xl p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Ticket className="size-5 text-coral" />
            <h2 className="text-lg font-extrabold text-ink tracking-tight">
              My Support Tickets
            </h2>
          </div>
          <span className="text-xs font-bold text-ink-muted">
            {myTickets.length} {myTickets.length === 1 ? "ticket" : "tickets"}
          </span>
        </div>

        {loadingTickets ? (
          <div className="py-8 text-center text-sm text-ink-muted">Loading your tickets...</div>
        ) : myTickets.length === 0 ? (
          <div className="py-8 text-center text-sm text-ink-muted">
            No support tickets yet. Submit a request above if you need help.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-peach/50 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="py-3 px-3">Ticket</th>
                  <th className="py-3 px-3">Subject</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Updated</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-peach/40 text-sm">
                {myTickets.map((t) => (
                  <tr key={t.id} className="hover:bg-surface-muted/40 transition-colors">
                    <td className="py-3 px-3 font-bold text-coral whitespace-nowrap">
                      {t.ticketNumber}
                    </td>
                    <td className="py-3 px-3 font-semibold text-ink max-w-xs truncate">
                      {t.subject}
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold text-ink-muted">
                      {t.category}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${PRIORITY_BADGE[t.priority]}`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE[t.status]}`}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-ink-muted whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        {new Date(t.updatedAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedTicketId(t.id)}
                        className="text-xs font-bold text-coral hover:underline"
                      >
                        View Thread
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AnimatedContainer>

      {/* Ticket Thread Modal */}
      {selectedTicketId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border-peach rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border-peach/50">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-coral">
                    {activeTicket?.ticketNumber || "..."}
                  </span>
                  {activeTicket && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGE[activeTicket.status]}`}
                    >
                      {activeTicket.status.replace("_", " ")}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-ink truncate mt-0.5">
                  {activeTicket?.subject || "Loading ticket..."}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicketId(null)}
                className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAF9F8] dark:bg-surface-muted/20">
              {loadingThread ? (
                <div className="py-8 text-center text-sm text-ink-muted">Loading messages...</div>
              ) : (
                activeTicket?.messages?.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col max-w-[85%] rounded-xl p-3.5 text-sm ${
                      m.isAdminReply
                        ? "self-start bg-card border border-border-peach/60 text-ink"
                        : "self-end ml-auto bg-coral text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[11px] font-bold opacity-80 mb-1">
                      <span>{m.isAdminReply ? "PetNest Support" : "You"}</span>
                      <span>•</span>
                      <span>{new Date(m.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
                  </div>
                ))
              )}
            </div>

            {activeTicket?.status === "CLOSED" ? (
              <div className="p-4 border-t border-border-peach/50 text-center text-xs font-semibold text-ink-muted flex items-center justify-center gap-1.5">
                <CheckCircle2 className="size-4 text-emerald-500" />
                This ticket is closed. Create a new ticket if you need further help.
              </div>
            ) : (
              <form
                onSubmit={handleReply}
                className="p-4 border-t border-border-peach/50 flex items-center gap-2.5 bg-card"
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-border-peach/60 bg-[#FAF9F8] dark:bg-surface-muted/30 text-sm text-ink focus:outline-none focus:border-coral"
                />
                <PrimaryButton
                  type="submit"
                  disabled={replying || !replyText.trim()}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5"
                >
                  <Send className="size-4" />
                  {replying ? "Sending" : "Reply"}
                </PrimaryButton>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
