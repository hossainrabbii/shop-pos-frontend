export interface CategoryFormData {
  name: string;
  description?: string;
}

export interface Category extends CategoryFormData {
  _id: string;
  shopId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}