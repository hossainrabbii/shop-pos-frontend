"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import { fetchSalesList } from "@/features/sale/sale.service";
import { fetchShopMembers } from "@/features/shop-member/shop-member.service";
import type { ShopMember } from "@/features/shop-member/shop-member.type";
import type { StatisticsPeriod } from "@/features/statistic/statistic.type";
import { ISale } from "../sale.type";

interface SellerOption {
  _id: string;
  name: string;
}

type SalesPeriodFilter = "all" | StatisticsPeriod;

interface DateBounds {
  start: Date;
  end: Date;
}

function getDateBounds(
  period: SalesPeriodFilter,
  year?: number,
  from?: string,
  to?: string,
): DateBounds | null {
  const now = new Date();

  if (period === "all") return null;

  if (period === "today") {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { start, end };
  }

  if (period === "week") {
    const start = new Date(now);
    start.setDate(now.getDate() - 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { start, end };
  }

  if (period === "month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { start, end };
  }

  if (period === "year") {
    const targetYear = year ?? now.getFullYear();
    return {
      start: new Date(targetYear, 0, 1, 0, 0, 0, 0),
      end: new Date(targetYear, 11, 31, 23, 59, 59, 999),
    };
  }

  if (period === "custom") {
    if (!from && !to) return null;
    const start = from
      ? new Date(`${from}T00:00:00.000`)
      : new Date(1970, 0, 1, 0, 0, 0, 0);
    const end = to
      ? new Date(`${to}T23:59:59.999`)
      : new Date(9999, 11, 31, 23, 59, 59, 999);
    return { start, end };
  }

  return null;
}

export default function SalesManagementClient() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();
  const years = useMemo(
    () => Array.from({ length: currentYear - 2019 }, (_, idx) => currentYear - idx),
    [currentYear],
  );

  const [activeShopId, setActiveShopId] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("activeShopId") : null,
  );
  const [sales, setSales] = useState<ISale[]>([]);
  const [sellers, setSellers] = useState<SellerOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination state
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<string>("");
  const [selectedSeller, setSelectedSeller] = useState<string>("");

  // Statistics-aligned period filters
  const [period, setPeriod] = useState<SalesPeriodFilter>("all");
  const [year, setYear] = useState<number>(currentYear - 1);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [dateError, setDateError] = useState<string>("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const resetAllFilters = useCallback(() => {
    setSearch("");
    setPaymentStatus("");
    setSelectedSeller("");
    setPeriod("all");
    setYear(currentYear - 1);
    setFromDate("");
    setToDate("");
    setDateError("");
    setPage(1);
  }, [currentYear]);

  useEffect(() => {
    const syncShopId = () => {
      const currentShopId = localStorage.getItem("activeShopId");
      if (!currentShopId) {
        router.replace("/me");
        return;
      }
      setActiveShopId((prev) => {
        if (prev !== currentShopId) {
          resetAllFilters();
        }
        return currentShopId;
      });
    };

    syncShopId();
    window.addEventListener("storage", syncShopId);
    window.addEventListener("active-shop-changed", syncShopId);
    return () => {
      window.removeEventListener("storage", syncShopId);
      window.removeEventListener("active-shop-changed", syncShopId);
    };
  }, [router, resetAllFilters]);

  const handleApiError = useCallback(
    (error: any, fallbackMessage: string) => {
      const status = error?.response?.status;
      const message =
        error?.response?.data?.message || error?.message || fallbackMessage;

      if (status === 403 && typeof window !== "undefined") {
        localStorage.removeItem("activeShopId");
        toast.error(message || "No active access to this shop");
        router.replace("/me");
        return;
      }

      toast.error(message);
    },
    [router],
  );

  // Fetch active shop's members for the seller filter dropdown
  useEffect(() => {
    if (!activeShopId) return;

    const fetchSellersData = async () => {
      try {
        const response = await fetchShopMembers();
        const membersList: ShopMember[] = Array.isArray(response?.data)
          ? response.data
          : [];

        const uniqueSellers = new Map<string, SellerOption>();
        for (const member of membersList) {
          const userObj =
            typeof member.userId === "object" && member.userId !== null
              ? member.userId
              : null;
          if (userObj?._id && !uniqueSellers.has(userObj._id)) {
            uniqueSellers.set(userObj._id, {
              _id: userObj._id,
              name: userObj.name || userObj.email || "Unknown Staff",
            });
          }
        }

        setSellers(Array.from(uniqueSellers.values()));
      } catch (err) {
        console.error("Failed to fetch shop sellers list", err);
        handleApiError(err, "Failed to load shop staff list");
      }
    };

    fetchSellersData();
  }, [activeShopId, handleApiError]);

  useEffect(() => {
    setPage(1);
  }, [search, paymentStatus, selectedSeller, period, year, fromDate, toDate]);

  const handlePeriodChange = (nextPeriod: SalesPeriodFilter) => {
    setDateError("");
    setPeriod(nextPeriod);
    if (nextPeriod === "year" && !year) {
      setYear(currentYear - 1);
    }
  };

  const loadSalesData = useCallback(async () => {
    if (!activeShopId) return;

    if (period === "custom" && fromDate && toDate && fromDate > toDate) {
      setDateError("From date cannot be greater than To date.");
      return;
    }
    setDateError("");

    try {
      setLoading(true);

      const limit = 10;
      const bounds = getDateBounds(period, year, fromDate, toDate);

      const salesRes = await fetchSalesList({
        page,
        limit,
        search: search || undefined,
        paymentStatus: paymentStatus || undefined,
        soldBy: selectedSeller || undefined,
        ...(period !== "all" ? { period } : {}),
        ...(period === "year" ? { year } : {}),
        ...(period === "custom"
          ? {
              from: fromDate || undefined,
              to: toDate || undefined,
            }
          : {}),
      });

      const rawSales: ISale[] = Array.isArray(salesRes?.data?.sales)
        ? salesRes.data.sales
        : [];

      // Client-side safety filter if backend ignores period/year/custom params
      const filteredSales = bounds
        ? rawSales.filter((sale) => {
            if (!sale.createdAt) return false;
            const created = new Date(sale.createdAt);
            return created >= bounds.start && created <= bounds.end;
          })
        : rawSales;

      setSales(filteredSales);

      const pagination = salesRes?.data?.pagination || {};
      const wasClientTrimmed = filteredSales.length !== rawSales.length;
      const totalRecs = wasClientTrimmed
        ? filteredSales.length
        : (pagination.totalRecords ?? filteredSales.length);
      setTotalRecords(totalRecs);

      const calculatedTotalPages = wasClientTrimmed
        ? Math.ceil(filteredSales.length / limit)
        : (pagination.totalPages ?? Math.ceil(totalRecs / limit));
      setTotalPages(calculatedTotalPages > 0 ? calculatedTotalPages : 1);
    } catch (err) {
      console.error("Failed to fetch sales data", err);
      handleApiError(err, "Failed to load sales records");
    } finally {
      setLoading(false);
    }
  }, [
    activeShopId,
    page,
    search,
    paymentStatus,
    selectedSeller,
    period,
    year,
    fromDate,
    toDate,
    handleApiError,
  ]);

  useEffect(() => {
    loadSalesData();
  }, [loadSalesData]);

  const hasActiveFilters = Boolean(
    search.trim() ||
      paymentStatus ||
      selectedSeller ||
      period !== "all" ||
      fromDate ||
      toDate,
  );

  return (
    <div className="min-h-screen lg:h-screen rounded-2xl border border-slate-200 flex flex-col px-4 sm:px-6 py-3 space-y-3 bg-white text-slate-900 font-sans lg:overflow-hidden">
      {/* Filters Toolbar */}
      <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-2.5 shrink-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search invoice, customer, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            aria-label="Payment status"
            className="px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="">All payments</option>
            <option value="PAID">Paid</option>
            <option value="DUE">Due</option>
          </select>

          <select
            value={selectedSeller}
            onChange={(e) => setSelectedSeller(e.target.value)}
            aria-label="Seller"
            className="px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="">All sellers</option>
            {sellers.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value as SalesPeriodFilter)}
            aria-label="Period"
            className="px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">This Month</option>
            <option value="year">Year</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        {(period === "year" || period === "custom" || hasActiveFilters) && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100">
            {period === "year" && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="sales-year"
                  className="text-[11px] font-semibold text-slate-500"
                >
                  Year
                </label>
                <select
                  id="sales-year"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="px-2.5 py-1.5 bg-slate-50/50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer"
                >
                  {years.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {period === "custom" && (
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="sales-from"
                  className="text-[11px] font-semibold text-slate-500"
                >
                  From
                </label>
                <input
                  id="sales-from"
                  type="date"
                  value={fromDate}
                  onChange={(e) => {
                    setDateError("");
                    setFromDate(e.target.value);
                  }}
                  className="px-2.5 py-1.5 bg-slate-50/50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
                <label
                  htmlFor="sales-to"
                  className="text-[11px] font-semibold text-slate-500"
                >
                  To
                </label>
                <input
                  id="sales-to"
                  type="date"
                  value={toDate}
                  onChange={(e) => {
                    setDateError("");
                    setToDate(e.target.value);
                  }}
                  className="px-2.5 py-1.5 bg-slate-50/50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset filters
              </button>
            )}
          </div>
        )}

        {dateError && (
          <p className="text-xs font-medium text-red-600">{dateError}</p>
        )}
      </div>

      {/* Scrollable Table Content */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col flex-1 min-h-0">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 flex-1">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            <p className="text-xs font-semibold text-slate-400">
              Retrieving sales records...
            </p>
          </div>
        ) : sales.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 space-y-2 flex-1">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              No sales transactions found.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto overflow-x-auto min-h-0">
            <table className="w-full text-left border-collapse relative">
              <thead className="sticky top-0 z-10 bg-slate-50 shadow-xs">
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                  <th className="px-3 py-3">Invoice</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Sold by</th>
                  <th className="px-3 py-3">Total</th>
                  <th className="px-3 py-3">Paid</th>
                  <th className="px-3 py-3">Due</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-800">
                {sales.map((sale) => {
                  const sellerName =
                    typeof sale.soldBy === "object" && sale.soldBy !== null
                      ? sale.soldBy.name
                      : "N/A";

                  return (
                    <tr
                      key={sale._id}
                      onClick={() => router.push(`/dashboard/sales/${sale._id}`)}
                      className="hover:bg-slate-50/80 transition group cursor-pointer"
                    >
                      <td className="px-3 py-2.5 text-slate-500 text-[11px]">
                        {sale.invoiceNumber}
                      </td>
                      <td className="px-3 py-2.5 pr-2">
                        <div className="font-medium text-slate-800 truncate max-w-[180px]">
                          {sale.customer?.name || "Walk-in Customer"}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                          {sale.customer?.phone || "No phone"}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-slate-700 truncate max-w-[140px]">
                        {sellerName}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-slate-900">
                        BDT {sale.totalAmount?.toLocaleString() || 0}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600">
                        BDT {sale.paidAmount?.toLocaleString() || 0}
                      </td>
                      <td className="px-3 py-2.5">
                        {sale.dueAmount > 0 ? (
                          <span className="bg-orange-100 text-orange-700 font-semibold px-2 py-0.5 rounded-md text-[11px]">
                            BDT {sale.dueAmount.toLocaleString()}
                          </span>
                        ) : (
                          <span className="bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-md text-[11px]">
                            Paid
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 text-[11px]">
                        {sale.createdAt
                          ? new Date(sale.createdAt).toLocaleDateString()
                          : "—"}
                      </td>
                      <td
                        className="px-3 py-2.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Link
                          href={`/dashboard/sales/${sale._id}`}
                          aria-label={`View invoice ${sale.invoiceNumber}`}
                          className="inline-flex p-1.5 bg-slate-50 group-hover:bg-slate-900 group-hover:text-white rounded-lg text-slate-600 transition border border-slate-100"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-white shrink-0">
        <div className="text-xs text-slate-500 font-medium">
          Page {page} of {totalPages} · {totalRecords} records
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1 || loading}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page >= totalPages || loading}
            className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}