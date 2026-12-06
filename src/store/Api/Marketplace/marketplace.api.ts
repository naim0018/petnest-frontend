import baseApi from '../BaseApi/BaseApi';
import type {
  CreateAccessoryPayload,
  CreateBookPayload,
  CreateLivePetPayload,
  CreateMedicinePayload,
  CreatePetFoodPayload,
  LivePetListing,
  MarketplaceOverviewResponse,
  PaginatedMarketplaceResponse,
  PetAccessoryListing,
  PetBookListing,
  PetFoodListing,
  PetMedicineListing,
  UpdateAccessoryPayload,
  UpdateBookPayload,
  UpdateLivePetPayload,
  UpdateMedicinePayload,
  UpdatePetFoodPayload,
  UpdateStatusPayload,
} from './marketplace.types';

const marketplaceApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    // ==================== OVERVIEW & QUICK STATUS ====================

    getMarketplaceOverview: builder.query<MarketplaceOverviewResponse, void>({
      query: () => '/marketplace/admin/overview',
      providesTags: [{ type: 'Marketplace', id: 'OVERVIEW' }],
    }),

    getMarketplaceStats: builder.query<
      {
        data: {
          totalActiveListings: number;
          inventoryCostValuation: number;
          totalRetailValuation: number;
          estimatedGrossProfit: number;
          averageGrossMargin: number;
          counts: {
            total: number;
            livePets: number;
            food: number;
            accessories: number;
            books: number;
            medicine: number;
          };
        };
      },
      void
    >({
      query: () => '/marketplace/admin/stats',
      providesTags: [{ type: 'Marketplace', id: 'OVERVIEW' }],
    }),

    getAdminMarketplaceListings: builder.query<
      {
        data: {
          items: Array<{
            id: string;
            title: string;
            price: number;
            salePrice?: number;
            buyingPrice?: number;
            stock: number;
            status: string;
            isFeatured?: boolean;
            storeName?: string;
            thumbnailImage?: string;
            domain: string;
            categoryLabel: string;
            createdAt: string;
          }>;
          meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
          };
        };
      },
      { domain?: string; search?: string; status?: string; page?: number; limit?: number } | void
    >({
      query: (params) => ({
        url: '/marketplace/admin/listings',
        params: params || {},
      }),
      providesTags: [{ type: 'Marketplace', id: 'LIST' }],
    }),

    getPublicMarketplaceListings: builder.query<
      {
        data: {
          items: Array<{
            id: string;
            title: string;
            description?: string;
            price: number;
            originalPrice?: number;
            stock: number;
            inStock: boolean;
            isFeatured?: boolean;
            storeName?: string;
            thumbnailImage: string;
            coverImage?: string;
            galleryImages?: string[];
            videoUrls?: string[];
            domain: string;
            category: string;
            species?: { id: string; name: string; slug: string } | null;
            breed?: { id: string; name: string; slug: string } | null;
            location: string;
            createdAt: string;
          }>;
          meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPrevPage: boolean;
          };
        };
      },
      {
        domain?: string;
        species?: string;
        breed?: string;
        location?: string;
        minPrice?: number;
        maxPrice?: number;
        search?: string;
        sortBy?: string;
        page?: number;
        limit?: number;
      } | void
    >({
      query: (params) => ({
        url: '/marketplace/listings',
        params: params || {},
      }),
      providesTags: [{ type: 'Marketplace', id: 'PUBLIC_LIST' }],
    }),

    getPublicMarketplaceListingById: builder.query<
      { data: any },
      { id: string; domain?: string }
    >({
      query: ({ id, domain }) => ({
        url: `/marketplace/listings/${id}`,
        params: domain ? { domain } : {},
      }),
      providesTags: (_res, _err, { id }) => [{ type: 'Marketplace', id: `PUBLIC_${id}` }],
    }),

    updateListingStatus: builder.mutation<{ success: boolean }, UpdateStatusPayload>({
      query: ({ type, id, status, rejectionReason }) => ({
        url: `/marketplace/${type}/${id}/status`,
        method: 'PATCH',
        body: { status, ...(rejectionReason !== undefined ? { rejectionReason } : {}) },
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'LIST' },
        { type: 'Marketplace', id: 'OVERVIEW' },
        { type: 'Marketplace', id: 'MY_STORE' },
      ],
    }),

    getAdminListingDetail: builder.query<
      { success?: boolean; data?: any } & Record<string, any>,
      { type: string; id: string }
    >({
      query: ({ type, id }) => `/marketplace/admin/listings/${type}/${id}`,
      providesTags: (_res, _err, { id }) => [{ type: 'Marketplace', id: `ADMIN_LISTING_${id}` }],
    }),

    resubmitSellerListing: builder.mutation<
      { success?: boolean; data?: any },
      { type: string; id: string; title?: string; price?: number; description?: string }
    >({
      query: ({ type, id, ...body }) => ({
        url: `/marketplace/stores/me/listings/${type}/${id}/resubmit`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'MY_STORE' },
        { type: 'Marketplace', id: 'LIST' },
      ],
    }),

    // ==================== 1. LIVE PETS ====================

    getLivePets: builder.query<PaginatedMarketplaceResponse<LivePetListing>, Record<string, any> | void>({
      query: (params) => ({
        url: '/marketplace/pets',
        params: params || {},
      }),
      providesTags: [{ type: 'Marketplace', id: 'PETS_LIST' }],
    }),

    getLivePetById: builder.query<LivePetListing, string>({
      query: (id) => `/marketplace/pets/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Marketplace', id: `PET_${id}` }],
    }),

    createLivePet: builder.mutation<LivePetListing, CreateLivePetPayload>({
      query: (body) => ({
        url: '/marketplace/pets',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'PETS_LIST' },
        { type: 'Marketplace', id: 'OVERVIEW' },
      ],
    }),

    updateLivePet: builder.mutation<LivePetListing, UpdateLivePetPayload>({
      query: ({ id, ...body }) => ({
        url: `/marketplace/pets/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: `PET_${id}` },
        { type: 'Marketplace', id: 'PETS_LIST' },
      ],
    }),

    deleteLivePet: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/marketplace/pets/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'PETS_LIST' }],
    }),

    // ==================== 2. PET FOOD ====================

    getPetFoods: builder.query<PaginatedMarketplaceResponse<PetFoodListing>, Record<string, any> | void>({
      query: (params) => ({
        url: '/marketplace/food',
        params: params || {},
      }),
      providesTags: [{ type: 'Marketplace', id: 'FOOD_LIST' }],
    }),

    getPetFoodById: builder.query<PetFoodListing, string>({
      query: (id) => `/marketplace/food/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Marketplace', id: `FOOD_${id}` }],
    }),

    createPetFood: builder.mutation<PetFoodListing, CreatePetFoodPayload>({
      query: (body) => ({
        url: '/marketplace/food',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'FOOD_LIST' },
        { type: 'Marketplace', id: 'OVERVIEW' },
      ],
    }),

    updatePetFood: builder.mutation<PetFoodListing, UpdatePetFoodPayload>({
      query: ({ id, ...body }) => ({
        url: `/marketplace/food/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: `FOOD_${id}` },
        { type: 'Marketplace', id: 'FOOD_LIST' },
      ],
    }),

    deletePetFood: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/marketplace/food/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'FOOD_LIST' }],
    }),

    // ==================== 3. ACCESSORIES ====================

    getAccessories: builder.query<PaginatedMarketplaceResponse<PetAccessoryListing>, Record<string, any> | void>({
      query: (params) => ({
        url: '/marketplace/accessories',
        params: params || {},
      }),
      providesTags: [{ type: 'Marketplace', id: 'ACCESSORY_LIST' }],
    }),

    getAccessoryById: builder.query<PetAccessoryListing, string>({
      query: (id) => `/marketplace/accessories/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Marketplace', id: `ACCESSORY_${id}` }],
    }),

    createAccessory: builder.mutation<PetAccessoryListing, CreateAccessoryPayload>({
      query: (body) => ({
        url: '/marketplace/accessories',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'ACCESSORY_LIST' },
        { type: 'Marketplace', id: 'OVERVIEW' },
      ],
    }),

    updateAccessory: builder.mutation<PetAccessoryListing, UpdateAccessoryPayload>({
      query: ({ id, ...body }) => ({
        url: `/marketplace/accessories/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: `ACCESSORY_${id}` },
        { type: 'Marketplace', id: 'ACCESSORY_LIST' },
      ],
    }),

    deleteAccessory: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/marketplace/accessories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'ACCESSORY_LIST' }],
    }),

    // ==================== 4. BOOKS ====================

    getBooks: builder.query<PaginatedMarketplaceResponse<PetBookListing>, Record<string, any> | void>({
      query: (params) => ({
        url: '/marketplace/books',
        params: params || {},
      }),
      providesTags: [{ type: 'Marketplace', id: 'BOOK_LIST' }],
    }),

    getBookById: builder.query<PetBookListing, string>({
      query: (id) => `/marketplace/books/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Marketplace', id: `BOOK_${id}` }],
    }),

    createBook: builder.mutation<PetBookListing, CreateBookPayload>({
      query: (body) => ({
        url: '/marketplace/books',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'BOOK_LIST' },
        { type: 'Marketplace', id: 'OVERVIEW' },
      ],
    }),

    updateBook: builder.mutation<PetBookListing, UpdateBookPayload>({
      query: ({ id, ...body }) => ({
        url: `/marketplace/books/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: `BOOK_${id}` },
        { type: 'Marketplace', id: 'BOOK_LIST' },
      ],
    }),

    deleteBook: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/marketplace/books/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'BOOK_LIST' }],
    }),

    // ==================== 5. MEDICINE ====================

    getMedicines: builder.query<PaginatedMarketplaceResponse<PetMedicineListing>, Record<string, any> | void>({
      query: (params) => ({
        url: '/marketplace/medicine',
        params: params || {},
      }),
      providesTags: [{ type: 'Marketplace', id: 'MEDICINE_LIST' }],
    }),

    getMedicineById: builder.query<PetMedicineListing, string>({
      query: (id) => `/marketplace/medicine/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Marketplace', id: `MEDICINE_${id}` }],
    }),

    createMedicine: builder.mutation<PetMedicineListing, CreateMedicinePayload>({
      query: (body) => ({
        url: '/marketplace/medicine',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'MEDICINE_LIST' },
        { type: 'Marketplace', id: 'OVERVIEW' },
      ],
    }),

    updateMedicine: builder.mutation<PetMedicineListing, UpdateMedicinePayload>({
      query: ({ id, ...body }) => ({
        url: `/marketplace/medicine/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: `MEDICINE_${id}` },
        { type: 'Marketplace', id: 'MEDICINE_LIST' },
      ],
    }),

    deleteMedicine: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/marketplace/medicine/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'MEDICINE_LIST' }],
    }),

    // ==================== USER STORES & ORDERS ====================

    getMyStore: builder.query<{ success: boolean; data: any }, void>({
      query: () => '/marketplace/stores/me',
      providesTags: [{ type: 'Marketplace', id: 'MY_STORE' }],
    }),

    getMyStoreOverview: builder.query<{ success: boolean; data: any }, void>({
      query: () => '/marketplace/stores/me/overview',
      providesTags: [
        { type: 'Marketplace', id: 'MY_STORE' },
        { type: 'Marketplace', id: 'MY_STORE_ORDERS' },
        { type: 'Marketplace', id: 'LIST' },
      ],
    }),

    createStore: builder.mutation<{ success: boolean; data: any }, any>({
      query: (body) => ({
        url: '/marketplace/stores',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'MY_STORE' }],
    }),

    resubmitStore: builder.mutation<{ success: boolean; data: any }, any>({
      query: (body) => ({
        url: '/marketplace/stores/me/resubmit',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'MY_STORE' },
        { type: 'Marketplace', id: 'ADMIN_STORES' },
      ],
    }),

    getMyStoreOrders: builder.query<{ success: boolean; data: any[] }, void>({
      query: () => '/marketplace/stores/me/orders',
      providesTags: [{ type: 'Marketplace', id: 'MY_STORE_ORDERS' }],
    }),

    updateStoreOrderStatus: builder.mutation<{ success: boolean; data: any }, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `/marketplace/stores/me/orders/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'MY_STORE_ORDERS' }],
    }),

    // ==================== ADMIN STORES ====================

    getAdminStores: builder.query<{ success?: boolean; data?: { items: any[]; stats: { total: number; approved: number; pending: number; rejected: number } }; items?: any[]; stats?: { total: number; approved: number; pending: number; rejected: number } }, void>({
      query: () => '/marketplace/stores',
      providesTags: [{ type: 'Marketplace', id: 'ADMIN_STORES' }],
    }),

    getAdminStoreById: builder.query<{ success?: boolean; data?: any } & Record<string, any>, string>({
      query: (id) => `/marketplace/stores/${id}`,
      providesTags: (_res, _err, id) => [{ type: 'Marketplace', id: `ADMIN_STORE_${id}` }],
    }),

    updateAdminStoreStatus: builder.mutation<
      { success?: boolean; data?: any },
      { id: string; status: 'APPROVED' | 'REJECTED' | 'PENDING'; rejectionReason?: string }
    >({
      query: ({ id, status, rejectionReason }) => ({
        url: `/marketplace/stores/${id}/status`,
        method: 'PATCH',
        body: { status, rejectionReason },
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: 'ADMIN_STORES' },
        { type: 'Marketplace', id: `ADMIN_STORE_${id}` },
      ],
    }),

    adminCreateStore: builder.mutation<
      { success?: boolean; data?: any },
      { name: string; description: string; phone: string; address: string; logo?: string; userId?: string }
    >({
      query: (body) => ({
        url: '/marketplace/stores/admin',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Marketplace', id: 'ADMIN_STORES' }],
    }),

    submitStoreVerification: builder.mutation<
      { success?: boolean; data?: any },
      {
        nidNumber: string;
        nidFrontUrl: string;
        nidBackUrl: string;
        tinNumber: string;
        tinCertificateUrl: string;
      }
    >({
      query: (body) => ({
        url: '/marketplace/stores/me/verification',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'MY_STORE' },
        { type: 'Marketplace', id: 'ADMIN_STORES' },
      ],
    }),

    updateAdminStoreVerification: builder.mutation<
      { success?: boolean; data?: any },
      { id: string; verificationStatus: 'VERIFIED' | 'REJECTED'; rejectionReason?: string }
    >({
      query: ({ id, verificationStatus, rejectionReason }) => ({
        url: `/marketplace/stores/${id}/verification`,
        method: 'PATCH',
        body: { verificationStatus, rejectionReason },
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: 'ADMIN_STORES' },
        { type: 'Marketplace', id: `ADMIN_STORE_${id}` },
        { type: 'Marketplace', id: 'MY_STORE' },
      ],
    }),

    submitStoreChanges: builder.mutation<{ success?: boolean; data?: any }, any>({
      query: (body) => ({
        url: '/marketplace/stores/me/changes',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [
        { type: 'Marketplace', id: 'MY_STORE' },
        { type: 'Marketplace', id: 'ADMIN_STORES' },
      ],
    }),

    reviewAdminStoreChanges: builder.mutation<
      { success?: boolean; data?: any },
      { id: string; decision: 'APPROVE' | 'REJECT'; rejectionReason?: string }
    >({
      query: ({ id, decision, rejectionReason }) => ({
        url: `/marketplace/stores/${id}/changes`,
        method: 'PATCH',
        body: { decision, rejectionReason },
      }),
      invalidatesTags: (_res, _err, { id }) => [
        { type: 'Marketplace', id: 'ADMIN_STORES' },
        { type: 'Marketplace', id: `ADMIN_STORE_${id}` },
        { type: 'Marketplace', id: 'MY_STORE' },
      ],
    }),
  }),
});

export const {
  useGetMarketplaceOverviewQuery,
  useGetMarketplaceStatsQuery,
  useGetAdminMarketplaceListingsQuery,
  useGetPublicMarketplaceListingsQuery,
  useGetPublicMarketplaceListingByIdQuery,
  useUpdateListingStatusMutation,
  useGetAdminListingDetailQuery,
  useResubmitSellerListingMutation,

  // Live Pets
  useGetLivePetsQuery,
  useGetLivePetByIdQuery,
  useCreateLivePetMutation,
  useUpdateLivePetMutation,
  useDeleteLivePetMutation,

  // Pet Food
  useGetPetFoodsQuery,
  useGetPetFoodByIdQuery,
  useCreatePetFoodMutation,
  useUpdatePetFoodMutation,
  useDeletePetFoodMutation,

  // Accessories
  useGetAccessoriesQuery,
  useGetAccessoryByIdQuery,
  useCreateAccessoryMutation,
  useUpdateAccessoryMutation,
  useDeleteAccessoryMutation,

  // Books
  useGetBooksQuery,
  useGetBookByIdQuery,
  useCreateBookMutation,
  useUpdateBookMutation,
  useDeleteBookMutation,

  // Medicine
  useGetMedicinesQuery,
  useGetMedicineByIdQuery,
  useCreateMedicineMutation,
  useUpdateMedicineMutation,
  useDeleteMedicineMutation,

  // User Stores & Orders
  useGetMyStoreQuery,
  useGetMyStoreOverviewQuery,
  useCreateStoreMutation,
  useResubmitStoreMutation,
  useGetMyStoreOrdersQuery,
  useUpdateStoreOrderStatusMutation,

  // Admin Stores
  useGetAdminStoresQuery,
  useGetAdminStoreByIdQuery,
  useUpdateAdminStoreStatusMutation,
  useAdminCreateStoreMutation,
  useSubmitStoreVerificationMutation,
  useUpdateAdminStoreVerificationMutation,
  useSubmitStoreChangesMutation,
  useReviewAdminStoreChangesMutation,
} = marketplaceApi;

export default marketplaceApi;
