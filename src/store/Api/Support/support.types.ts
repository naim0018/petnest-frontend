export type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH";
export type TicketCategory = "GENERAL" | "ACCOUNT" | "GUIDES" | "MARKETPLACE" | "BUG";

export interface SupportUserSummary {
  id: string;
  name: string;
  email?: string;
  role?: string;
  profile?: { avatar?: string | null } | null;
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  senderId: string;
  isAdminReply: boolean;
  message: string;
  createdAt: string;
  sender?: SupportUserSummary;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userId: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  resolvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: SupportUserSummary;
  messages?: SupportMessage[];
  _count?: { messages: number };
}

export interface SupportStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
}

export interface CreateSupportTicketPayload {
  subject: string;
  message: string;
  category?: TicketCategory;
  priority?: TicketPriority;
}

export interface AdminTicketsQuery {
  search?: string;
  status?: TicketStatus | "";
  priority?: TicketPriority | "";
  category?: TicketCategory | "";
}
