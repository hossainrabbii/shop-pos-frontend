import type { Metadata } from "next";
import ShopMembersClient from "@/features/shop-member/components/ShopMembersClient";

export const metadata: Metadata = {
  title: "Shop Members | ShopPOS",
  description:
    "Manage shop staff, roles, pending join requests, and access permissions.",
};

export default function ShopMembersPage() {
  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 min-h-screen bg-slate-50/60">
      <ShopMembersClient />
    </div>
  );
}