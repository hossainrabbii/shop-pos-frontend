"use client";

import { useEffect, useState } from "react";
import { fetchActiveShop } from "@/features/shop/shop.service";

interface DraftReceiptItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  warrantyMonths?: number;
  subtotal: number;
}

interface DraftReceiptViewProps {
  items: DraftReceiptItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  onBack: () => void;
  onDownload: () => void;
  isDownloading: boolean;
}

interface ShopInfo {
  name: string;
  logo?: string;
  phone?: string;
  alternativePhone?: string;
  email?: string;
  address?: string;
  city?: string;
  website?: string;
  receiptFooter?: string;
}

const formatBDT = (amount: number) => {
  return `BDT ${amount.toLocaleString("en-BD", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

export default function DraftReceiptView({
  items,
  subtotal,
  discount,
  totalAmount,
  onBack,
  onDownload,
  isDownloading,
}: DraftReceiptViewProps) {
  const [shopInfo, setShopInfo] = useState<ShopInfo | null>(null);

  const [isLoadingShop, setIsLoadingShop] = useState(true);

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const response = await fetchActiveShop();

        if (response) {
          setShopInfo(response);
        }
      } catch (error) {
        console.error("Failed to load shop information:", error);
      } finally {
        setIsLoadingShop(false);
      }
    };

    fetchShop();
  }, []);

  if (isLoadingShop) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-sm text-gray-600">Loading shop information...</p>
      </div>
    );
  }

  const activeShop = shopInfo || {
    name: "YOUR SHOP NAME",
    address: "",
    city: "",
    phone: "",
    alternativePhone: "",
    email: "",
    website: "",
    receiptFooter: "",
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="flex flex-col items-center gap-4">
        {/* Buttons */}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            className="rounded-md bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            disabled={isDownloading}
          >
            Back to Sale
          </button>

          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDownloading ? "Downloading..." : "Download PDF"}
          </button>
        </div>

        {/* =================================================
            Draft Receipt
        ================================================= */}

        <div
          id="draft-receipt"
          className="w-[80mm] p-2 bg-white text-black font-mono text-[11px] leading-tight select-none"
        >
          {/* Shop Header */}

          <div className="text-center">
            <h2 className="text-[18px] font-bold">{activeShop.name}</h2>

            {activeShop.address && (
              <p className="text-[10px] text-zinc-600">{activeShop.address}</p>
            )}

            {activeShop.city && (
              <p className="text-[10px] text-zinc-600">{activeShop.city}</p>
            )}

            {/* Phone */}

            {activeShop.phone && (
              <p className="text-[10px] text-zinc-600">
                Phone: {activeShop.phone}
              </p>
            )}

            {/* Alternative Phone */}

            {activeShop.alternativePhone && (
              <p className="text-[10px] text-zinc-600">
                Alt. Phone: {activeShop.alternativePhone}
              </p>
            )}

            {/* Email */}

            {activeShop.email && (
              <p className="text-[10px] text-zinc-600">{activeShop.email}</p>
            )}

            {/* Website */}

            {activeShop.website && (
              <p className="text-[10px] text-zinc-600">{activeShop.website}</p>
            )}
          </div>

          <div className="border-t border-dashed border-zinc-500 my-2" />

          {/* Draft Notice */}

          <div className="text-center text-[11px]">
            This is a draft estimate only
          </div>

          <div className="border-t border-dashed border-zinc-500 my-2" />

          {/* Table Header */}

          <div className="grid grid-cols-[1fr_30px_45px_55px] gap-1 font-bold text-[10px]">
            <span>ITEM(s)</span>

            <span className="text-right">QTY/KG/Ltr</span>

            <span className="text-right">PRICE</span>

            <span className="text-right">TOTAL</span>
          </div>

          {/* Items */}

          <div className="mt-1">
            {items.map((item, index) => (
              <div
                key={`${item.productName}-${index}`}
                className="border-b border-zinc-200 py-1.5"
              >
                <div className="grid grid-cols-[1fr_30px_45px_55px] gap-1 items-start">
                  <span className="font-medium">{item.productName}</span>

                  <span className="text-right">{item.quantity}</span>

                  <span className="text-right">{item.unitPrice}</span>

                  <span className="text-right font-medium">
                    {item.subtotal}
                  </span>
                </div>

                {item.warrantyMonths && item.warrantyMonths > 0 && (
                  <div className="mt-0.5 text-[10px] italic text-zinc-500">
                    Warranty: {item.warrantyMonths} Month(s)
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-zinc-500 my-2" />

          {/* Summary */}

          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Subtotal:</span>

              <span>{formatBDT(subtotal)}</span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-zinc-600">
                <span>Discount:</span>

                <span>- {formatBDT(discount)}</span>
              </div>
            )}

            <div className="flex justify-between border-t border-zinc-900 pt-1 font-bold">
              <span>Estimated Total:</span>

              <span>{formatBDT(totalAmount)}</span>
            </div>
          </div>

          <div className="border-t border-dashed border-zinc-500 my-2" />

          {/* Draft Warning */}

          <div className="text-center">
            <p className="font-bold">DRAFT — NOT A SALE</p>

            <p className="mt-1 text-[10px]">
              This document is not a sales invoice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
