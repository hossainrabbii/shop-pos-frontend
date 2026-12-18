// export interface IShop {
//   _id?: string;
//   name: string;
//   logo?: string;
//   phone?: string;
//   alternativePhone?: string;
//   email?: string;
//   address?: string;
//   city?: string;
//   website?: string;
//   receiptFooter?: string;
//   createdAt?: string;
//   updatedAt?: string;
// }

export type ShopMemberRole = "OWNER" | "ADMIN" | "MEMBER";
export type ShopMemberStatus =
  | "ACTIVE"
  | "PENDING_INVITE"
  | "PENDING_REQUEST"
  | "SUSPENDED";

export interface IShop {
  _id: string;
  name: string;
  joinCode: string;
  createdBy: string;
  logo?: string;
  phone?: string;
  alternativePhone?: string;
  email?: string;
  address?: string;
  city?: string;
  website?: string;
  receiptFooter?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShopFormData {
  name: string;
  phone?: string;
  alternativePhone?: string;
  email?: string;
  address?: string;
  city?: string;
  website?: string;
  receiptFooter?: string;
}

export interface JoinShopFormData {
  joinCode: string;
}

export interface MyShopMembership {
  membershipId: string;
  role: ShopMemberRole;
  status: ShopMemberStatus;
  joiningDate?: string;
  shop: IShop;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}