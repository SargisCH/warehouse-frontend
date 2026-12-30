import { api } from "./api";
import { toQueryString } from "helpers/money";
import {
  GroupDimension,
  Measure,
  ReportResponse,
  SalesReportFilters,
} from "types";

type ManagerBalanceRow = {
  managerId: number;
  managerCode: string;
  managerName: string;
  balance: string;
};

export type ManagerStockReportRow = {
  managerId: number;
  managerCode: string;
  managerName: string;
  productId: number;
  productCode: string | null;
  productName: string | null;
  unitName: string | null;
  quantity: string;
};

const reportApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // «Վաճառքների վերլուծություն»
    getSalesAnalysis: builder.query<
      ReportResponse,
      SalesReportFilters & { page?: number; dateFrom: string; dateTo: string }
    >({
      query: (filters) => ({
        url: `report/sales-analysis?${toQueryString(filters)}`,
        method: "GET",
      }),
    }),
    // «Վաճառքների համեմատական» - a POST, since periods and groupings nest.
    getSalesComparison: builder.mutation<
      ReportResponse & {
        periods: Array<{ from: string; to: string }>;
        groupBy: GroupDimension[];
        measures: Measure[];
      },
      SalesReportFilters & {
        page?: number;
        periods: Array<{ from: string; to: string }>;
        groupBy: GroupDimension[];
        measures: Measure[];
        includeZeroRows?: boolean;
        sortBy?: "label" | "value";
        explodeKits?: boolean;
      }
    >({
      query: (body) => ({
        url: "report/sales-comparison",
        method: "POST",
        body,
      }),
    }),
    // «Ըստ գնորդի քաղվածք»
    getClientStatement: builder.query<
      ReportResponse & {
        client: { id: number; code: string; name: string };
        opening: string;
        closing: string;
      },
      { page?: number; clientId: string; dateFrom: string; dateTo: string }
    >({
      providesTags: ["ClientBalance"],
      query: (filters) => ({
        url: `report/client-statement?${toQueryString(filters)}`,
        method: "GET",
      }),
    }),
    // «Ըստ գնորդի մնացորդներ»
    getClientBalances: builder.query<
      ReportResponse & { date: string },
      {
        page?: number;
        date?: string;
        clientGroupId?: string;
        managerId?: string;
        salesZoneId?: string;
      }
    >({
      providesTags: ["ClientBalance"],
      query: (filters) => ({
        url: `report/client-balances?${toQueryString(filters)}`,
        method: "GET",
      }),
    }),
    // «Ըստ մենեջերի մնացորդներ»
    getManagerBalances: builder.query<
      {
        totalCount?: number;
        date: string;
        rows: ManagerBalanceRow[];
        totals: { balance: string };
      },
      { page?: number; date?: string }
    >({
      providesTags: ["ManagerCash"],
      query: (filters) => ({
        url: `report/manager-balances?${toQueryString(filters)}`,
        method: "GET",
      }),
    }),
    // «Ըստ մենեջերի ապրանքի մնացորդ»
    getManagerStockReport: builder.query<
      ReportResponse<ManagerStockReportRow>,
      { page?: number; managerId?: string; productGroupId?: string }
    >({
      providesTags: ["ManagerStock"],
      query: (filters) => ({
        url: `report/manager-stock?${toQueryString(filters)}`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useGetSalesAnalysisQuery,
  useLazyGetSalesAnalysisQuery,
  useGetSalesComparisonMutation,
  useLazyGetClientStatementQuery,
  useGetClientBalancesQuery,
  useGetManagerBalancesQuery,
  useGetManagerStockReportQuery,
  useLazyGetManagerStockReportQuery,
} = reportApi;
