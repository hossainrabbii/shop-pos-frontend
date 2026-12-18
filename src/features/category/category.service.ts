import { api } from "@/lib/api";
import { CategoryFormData } from "./category.type";

const getShopHeader = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  const shopId = localStorage.getItem("activeShopId");
  return shopId ? { "x-shop-id": shopId } : {};
};

export const fetchCategoryList = async () => {
  const response = await api.get("/categories", {
    headers: getShopHeader(),
  });
  return response.data;
};

export const createCategory = async (data: CategoryFormData) => {
  const response = await api.post("/categories", data, {
    headers: getShopHeader(),
  });
  return response.data;
};

export const updateCategory = async (
  id: string,
  data: Partial<CategoryFormData> & { isActive?: boolean },
) => {
  const response = await api.patch(`/categories/${id}`, data, {
    headers: getShopHeader(),
  });
  return response.data;
};