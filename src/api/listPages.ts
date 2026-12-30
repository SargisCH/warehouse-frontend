import type { Warehouse } from "./warehouse";
import type { ProductGroup } from "./productGroup";
import { api } from "./api";
import {
  Client,
  ClientGroup,
  SalesZone,
  Manager,
  Supplier,
  Supply,
} from "types";

type Page<T> = { rows: T[]; totals: { count: number } };
type Filters = {
  page: number;
  searchTerm?: string;
  managerId?: number;
  sortKey?: string;
  sortOrder?: string;
};

// Keep the array endpoints used by select controls separate from list pages.
const pages = api
  .enhanceEndpoints({ addTagTypes: ["Clients", "Managers", "SalesZones"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      warehousePage: builder.query<Page<Warehouse>, Filters>({
        query: (params) => ({ url: "warehouses", params }),
      }),
      productGroupPage: builder.query<Page<ProductGroup>, Filters>({
        query: (params) => ({ url: "product_groups", params }),
      }),
      clientGroupPage: builder.query<Page<ClientGroup>, Filters>({
        query: (params) => ({ url: "client-group", params }),
      }),
      salesZonePage: builder.query<Page<SalesZone>, Filters>({
        providesTags: ["SalesZones"],
        query: (params) => ({ url: "sales-zone", params }),
      }),
      clientPage: builder.query<Page<Client>, Filters>({
        providesTags: ["Clients"],
        query: (params) => ({ url: "client", params }),
      }),
      managerPage: builder.query<Page<Manager>, Filters>({
        providesTags: ["Managers"],
        query: (params) => ({ url: "manager", params }),
      }),
      supplierPage: builder.query<Page<Supplier>, Filters>({
        query: (params) => ({ url: "supplier", params }),
      }),
      supplyPage: builder.query<Page<Supply>, Filters>({
        query: (params) => ({ url: "supplies", params }),
        transformResponse: ({
          data,
          total,
        }: {
          data: Supply[];
          total: number;
        }) => ({ rows: data, totals: { count: total } }),
      }),
    }),
  });
export const {
  useWarehousePageQuery,
  useProductGroupPageQuery,
  useClientGroupPageQuery,
  useSalesZonePageQuery,
  useClientPageQuery,
  useManagerPageQuery,
  useSupplierPageQuery,
  useSupplyPageQuery,
} = pages;
