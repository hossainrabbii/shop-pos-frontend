import { api } from "@/lib/api";
import { ICreateSalePayload } from "./sale.type";

const getShopHeader = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  const shopId = localStorage.getItem("activeShopId");
  return shopId ? { "x-shop-id": shopId } : {};
};

// Create a sale
export const createSaleService = async (saleData: ICreateSalePayload) => {
  const response = await api.post("/sales", saleData, {
    headers: getShopHeader(),
  });
  return response.data;
};

// Get sales list with filters and pagination
export const fetchSalesList = async (params?: {
  page?: string | number;
  limit?: string | number;
  search?: string;
  paymentStatus?: string;
  soldBy?: string;
  from?: string;
  to?: string;
}) => {
  const response = await api.get("/sales", {
    params,
    headers: getShopHeader(),
  });
  return response.data;
};

// Fetch sales statistics
export const fetchSalesStatistics = async (params?: {
  period?: string;
  year?: string;
  from?: string;
  to?: string;
}) => {
  const response = await api.get("/sales/statistics", {
    params,
    headers: getShopHeader(),
  });
  return response.data;
};

// Fetch single sale
export const getSingleSale = async (id: string) => {
  const response = await api.get(`/sales/${id}`, {
    headers: getShopHeader(),
  });
  return response.data;
};

// Add payment to a sale invoice
export const addSalePayment = async (saleId: string, amount: number) => {
  const response = await api.post(
    `/sales/${saleId}/payment`,
    { amount },
    {
      headers: getShopHeader(),
    },
  );
  return response.data;
};