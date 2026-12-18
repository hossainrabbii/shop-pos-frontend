// import { api } from "@/lib/api";
// import { IShop } from "./shop.type";
// import { IShopFormValues } from "./shop.validation";

// export const getShopSettings = async (): Promise<IShop | null> => {
//   const response = await api.get("/shop");
//   return response.data?.data || response.data;
// };

// export const updateShopSettings = async (
//   data: IShopFormValues,
// ): Promise<IShop> => {
//   const response = await api.patch("/shop", data);
//   return response.data?.data || response.data;
// };

// export const createShopSettings = async (
//   data: IShopFormValues,
// ): Promise<IShop> => {
//   const response = await api.post("/shop", data);
//   return response.data?.data || response.data;
// };
import { api } from "@/lib/api";
import type {
  ApiResponse,
  JoinShopFormData,
  MyShopMembership,
  IShop,
  ShopFormData,
} from "./shop.type";

const getShopHeader = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  const shopId = localStorage.getItem("activeShopId");
  return shopId ? { "x-shop-id": shopId } : {};
};

export const fetchMyShops = async (): Promise<ApiResponse<MyShopMembership[]>> => {
  const response = await api.get<ApiResponse<MyShopMembership[]>>("/shop/my-shops");
  return response.data;
};

export const fetchActiveShop = async (): Promise<IShop | null> => {
  if (typeof window === "undefined") return null;
  const activeShopId = localStorage.getItem("activeShopId");
  if (!activeShopId) return null;

  const res = await fetchMyShops();
  const memberships = res?.data || [];
  const match = memberships.find((m) => m.shop?._id === activeShopId);
  return match?.shop ?? null;
};

export const createShop = async (
  data: ShopFormData,
): Promise<ApiResponse<{ shop: IShop; membership: unknown }>> => {
  const response = await api.post("/shop", data);
  return response.data;
};

export const updateShop = async (
  shopId: string,
  data: Partial<ShopFormData>,
): Promise<ApiResponse<IShop>> => {
  const response = await api.patch(`/shop/${shopId}`, data, {
    headers: getShopHeader(),
  });
  return response.data;
};

export const requestToJoinShop = async (
  data: JoinShopFormData,
): Promise<
  ApiResponse<{
    membership: unknown;
    shop: { id: string; name: string; joinCode: string };
  }>
> => {
  const response = await api.post("/shop-member/join-request", data);
  return response.data;
};