import baseApi from "../BaseApi/BaseApi";
import type {
  AdminTicketsQuery,
  CreateSupportTicketPayload,
  SupportMessage,
  SupportStats,
  SupportTicket,
  TicketPriority,
  TicketStatus,
} from "./support.types";

const supportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createSupportTicket: builder.mutation<SupportTicket, CreateSupportTicketPayload>({
      query: (body) => ({
        url: "/support/tickets",
        method: "POST",
        body,
      }),
      transformResponse: (res: { data?: SupportTicket } | SupportTicket) =>
        (res as { data?: SupportTicket }).data ?? (res as SupportTicket),
      invalidatesTags: ["SupportTickets" as never],
    }),

    getMySupportTickets: builder.query<SupportTicket[], { status?: TicketStatus | "" } | void>({
      query: (params) => ({
        url: "/support/tickets/my",
        method: "GET",
        params: params && params.status ? { status: params.status } : undefined,
      }),
      transformResponse: (res: { data?: SupportTicket[] } | SupportTicket[]) =>
        Array.isArray(res) ? res : res?.data ?? [],
      providesTags: ["SupportTickets" as never],
    }),

    getSupportTicketById: builder.query<SupportTicket, string>({
      query: (id) => ({
        url: `/support/tickets/${id}`,
        method: "GET",
      }),
      transformResponse: (res: { data?: SupportTicket } | SupportTicket) =>
        (res as { data?: SupportTicket }).data ?? (res as SupportTicket),
      providesTags: (_res, _err, id) => [{ type: "SupportTickets" as never, id }],
    }),

    replySupportTicket: builder.mutation<SupportMessage, { id: string; message: string }>({
      query: ({ id, message }) => ({
        url: `/support/tickets/${id}/messages`,
        method: "POST",
        body: { message },
      }),
      transformResponse: (res: { data?: SupportMessage } | SupportMessage) =>
        (res as { data?: SupportMessage }).data ?? (res as SupportMessage),
      invalidatesTags: (_res, _err, { id }) => [
        "SupportTickets" as never,
        { type: "SupportTickets" as never, id },
      ],
    }),

    getAdminSupportStats: builder.query<SupportStats, void>({
      query: () => ({
        url: "/support/admin/stats",
        method: "GET",
      }),
      transformResponse: (res: { data?: SupportStats } | SupportStats) =>
        (res as { data?: SupportStats }).data ?? (res as SupportStats),
      providesTags: ["SupportTickets" as never],
    }),

    getAdminSupportTickets: builder.query<SupportTicket[], AdminTicketsQuery | void>({
      query: (params) => {
        const clean: Record<string, string> = {};
        if (params?.search) clean.search = params.search;
        if (params?.status) clean.status = params.status;
        if (params?.priority) clean.priority = params.priority;
        if (params?.category) clean.category = params.category;
        return {
          url: "/support/admin/tickets",
          method: "GET",
          params: Object.keys(clean).length ? clean : undefined,
        };
      },
      transformResponse: (res: { data?: SupportTicket[] } | SupportTicket[]) =>
        Array.isArray(res) ? res : res?.data ?? [],
      providesTags: ["SupportTickets" as never],
    }),

    updateAdminSupportTicket: builder.mutation<
      SupportTicket,
      { id: string; status?: TicketStatus; priority?: TicketPriority }
    >({
      query: ({ id, ...body }) => ({
        url: `/support/admin/tickets/${id}`,
        method: "PATCH",
        body,
      }),
      transformResponse: (res: { data?: SupportTicket } | SupportTicket) =>
        (res as { data?: SupportTicket }).data ?? (res as SupportTicket),
      invalidatesTags: (_res, _err, { id }) => [
        "SupportTickets" as never,
        { type: "SupportTickets" as never, id },
      ],
    }),

    replyAdminSupportTicket: builder.mutation<SupportMessage, { id: string; message: string }>({
      query: ({ id, message }) => ({
        url: `/support/admin/tickets/${id}/messages`,
        method: "POST",
        body: { message },
      }),
      transformResponse: (res: { data?: SupportMessage } | SupportMessage) =>
        (res as { data?: SupportMessage }).data ?? (res as SupportMessage),
      invalidatesTags: (_res, _err, { id }) => [
        "SupportTickets" as never,
        { type: "SupportTickets" as never, id },
      ],
    }),
  }),
});

export const {
  useCreateSupportTicketMutation,
  useGetMySupportTicketsQuery,
  useGetSupportTicketByIdQuery,
  useReplySupportTicketMutation,
  useGetAdminSupportStatsQuery,
  useGetAdminSupportTicketsQuery,
  useUpdateAdminSupportTicketMutation,
  useReplyAdminSupportTicketMutation,
} = supportApi;
