export type ShopMemberRole = "OWNER" | "ADMIN" | "MEMBER";

export type ShopMemberStatus =
  | "ACTIVE"
  | "PENDING_INVITE"
  | "PENDING_REQUEST"
  | "SUSPENDED";

export interface PopulatedMemberUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  status?: string;
}

export interface ShopMember {
  _id: string;
  userId: PopulatedMemberUser;
  shopId: string;
  role: ShopMemberRole;
  status: ShopMemberStatus;
  designation?: string;
  salary?: number;
  joiningDate?: string;
  invitedBy?: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface AddShopMemberPayload {
  email: string;
  role?: "ADMIN" | "MEMBER";
  designation?: string;
  salary?: number;
  joiningDate?: string;
  activateImmediately?: boolean;
}

export interface UpdateShopMemberPayload {
  role?: "ADMIN" | "MEMBER";
  status?: ShopMemberStatus;
  designation?: string | null;
  salary?: number | null;
  joiningDate?: string | null;
}