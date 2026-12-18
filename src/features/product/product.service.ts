import { api } from "@/lib/api";
import { ProductFormData } from "./product.validation";

const getShopHeader = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  const shopId = localStorage.getItem("activeShopId");
  return shopId ? { "x-shop-id": shopId } : {};
};

export const fetchProducts = async () => {
  const response = await api.get("/products", {
    headers: getShopHeader(),
  });
  return response.data;
};

export const fetchActiveCategories = async () => {
  const response = await api.get("/categories", {
    headers: getShopHeader(),
  });
  const list = response.data?.data ?? response.data ?? [];
  return Array.isArray(list) ? list.filter((cat: { isActive?: boolean }) => cat.isActive !== false) : [];
};

export const createProduct = async (data: ProductFormData) => {
  const response = await api.post("/products", data, {
    headers: getShopHeader(),
  });
  return response.data;
};

export const updateProduct = async (
  id: string,
  data: Partial<ProductFormData>,
) => {
  const response = await api.patch(`/products/${id}`, data, {
    headers: getShopHeader(),
  });
  return response.data;
};

export const toggleProductStatus = async (id: string, isActive: boolean) => {
  const response = await api.patch(
    `/products/${id}`,
    { isActive },
    {
      headers: getShopHeader(),
    },
  );
  return response.data;
};