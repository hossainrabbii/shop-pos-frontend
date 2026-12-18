import { api } from "@/lib/api";
import type {
  AddShopMemberPayload,
  ShopMemberStatus,
  UpdateShopMemberPayload,
} from "./shop-member.type";

const getShopHeader = (): Record<string, string> => {
  if (typeof window === "undefined") return {};
  const shopId = localStorage.getItem("activeShopId");
  return shopId ? { "x-shop-id": shopId } : {};
};

// No x-shop-id required (used on /me page)
export const requestToJoinShop = async (joinCode: string) => {
  const response = await api.post("/shop-member/join-request", { joinCode });
  return response.data;
};

// Shop-scoped routes
export const fetchShopMembers = async (status?: ShopMemberStatus) => {
  const response = await api.get("/shop-member", {
    params: status ? { status } : undefined,
    headers: getShopHeader(),
  });
  return response.data;
};

export const fetchShopMemberById = async (memberId: string) => {
  const response = await api.get(`/shop-member/${memberId}`, {
    headers: getShopHeader(),
  });
  return response.data;
};

export const addShopMember = async (payload: AddShopMemberPayload) => {
  const response = await api.post("/shop-member", payload, {
    headers: getShopHeader(),
  });
  return response.data;
};

export const updateShopMember = async (
  memberId: string,
  payload: UpdateShopMemberPayload,
) => {
  const response = await api.patch(`/shop-member/${memberId}`, payload, {
    headers: getShopHeader(),
  });
  return response.data;
};

export const deactivateShopMember = async (memberId: string) => {
  const response = await api.patch(
    `/shop-member/${memberId}/deactivate`,
    {},
    {
      headers: getShopHeader(),
    },
  );
  return response.data;
};

export const removeShopMember = async (memberId: string) => {
  const response = await api.delete(`/shop-member/${memberId}`, {
    headers: getShopHeader(),
  });
  return response.data;
};