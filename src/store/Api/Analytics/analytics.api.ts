import baseApi from "../BaseApi/BaseApi";
import type { VisitorAnalyticsData } from "./analytics.types";

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVisitorAnalytics: builder.query<
      { success: boolean; statusCode: number; data: VisitorAnalyticsData } | VisitorAnalyticsData,
      void
    >({
      query: () => "/analytics/visitors",
      providesTags: ["Analytics" as any],
    }),
    getLiveVisitors: builder.query<{ liveVisitors: number }, void>({
      query: () => "/analytics/live",
      transformResponse: (res: { data?: { liveVisitors: number } } | { liveVisitors: number }) =>
        (res as { data?: { liveVisitors: number } })?.data ?? (res as { liveVisitors: number }),
    }),
    pingVisitor: builder.mutation<{ liveVisitors: number }, void>({
      query: () => ({
        url: "/analytics/ping",
        method: "POST",
      }),
      transformResponse: (res: { data?: { liveVisitors: number } } | { liveVisitors: number }) =>
        (res as { data?: { liveVisitors: number } })?.data ?? (res as { liveVisitors: number }),
    }),
  }),
});

export const {
  useGetVisitorAnalyticsQuery,
  useGetLiveVisitorsQuery,
  usePingVisitorMutation,
} = analyticsApi;
