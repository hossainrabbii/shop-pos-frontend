"use client";

import { downloadSaleReceiptPDF } from "@/features/sale/utils/downloadSaleReceiptPDF";
import { fetchActiveShop } from "@/features/shop/shop.service";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

interface ThermalReceiptProps {
  receiptData: {
    invoiceNumber: string;
    createdAt: string;

    customer?: {
      name: string;
      phone?: string;
      address?: string;
    };

    soldBy?: {
      name: string;
    };

    items: Array<{
      product: {
        name: string;
        sku?: string;
      };
      quantity: number;
      unitPrice: number;
      warrantyMonths?: number;
      subtotal: number;
    }>;

    warrantyConditions?: string[];

    subTotal?: number;
    discount?: number;

    totalAmount: number;
    paidAmount: number;
    dueAmount: number;

    dueCommitmentMonths?: number;
  };

  shopInfo?: {
    name?: string;
    address?: string;
    city?: string;
    phone?: string;
    alternativePhone?: string;
    email?: string;
    website?: string;
    receiptFooter?: string;
  };
}

export default function ThermalReceipt({
  receiptData,
  shopInfo,
}: ThermalReceiptProps) {
  const [fetchedShop, setFetchedShop] = useState<any>(null);
  const [isLoadingShop, setIsLoadingShop] = useState(!shopInfo);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    // Only fetch if shopInfo prop wasn't passed down externally
    if (!shopInfo) {
      const fetchShop = async () => {
        try {
          const response = await fetchActiveShop();

          if (response) {
            setFetchedShop(response);
          }
        } catch (error) {
          console.log(
            "Could not load shop settings from backend, using default demo values.",
            error,
          );
        } finally {
          setIsLoadingShop(false);
        }
      };

      fetchShop();
    }
  }, [shopInfo]);

  if (isLoadingShop && !shopInfo) {
    return (
      <div className="flex flex-col items-center">
        <div
          id="thermal-receipt"
          className="w-[80mm] h-[150px] p-4 bg-white text-black font-mono text-[11px] flex flex-col items-center justify-center space-y-2 select-none"
        >
          <div className="animate-spin rounded-full h-5 w-5 border-2 border-black border-t-transparent" />

          <p className="text-[10px] text-zinc-600">
            Fetching shop info...
          </p>
        </div>
      </div>
    );
  }

  const activeShop =
    shopInfo ||
    fetchedShop || {
      name: "YOUR SHOP NAME",
      address: "123 Market Road, Dhaka",
      city: "",
      phone: "+880 1700-000000",
      alternativePhone: "",
      email: "",
      website: "",
      receiptFooter: "Thank you for your purchase!",
    };

  // ---------------------------------------------------------
  // Download receipt PDF
  // ---------------------------------------------------------

  const handleDownloadReceipt = async () => {
    try {
      setIsDownloading(true);

      if (!activeShop.name) {
        toast.error(
          "Shop information is not available.",
        );

        return;
      }

      await downloadSaleReceiptPDF({
        receiptData,

        shopInfo: {
          shopName: activeShop.name,
          address: activeShop.address,
          city: activeShop.city,
          phone: activeShop.phone,
          alternativePhone:
            activeShop.alternativePhone,
          email: activeShop.email,
          website: activeShop.website,
          receiptFooter:
            activeShop.receiptFooter,
        },
      });

      toast.success(
        "Receipt PDF downloaded successfully.",
      );
    } catch (error) {
      console.error(
        "Failed to download receipt PDF:",
        error,
      );

      const message =
        error instanceof Error
          ? error.message
          : String(error);

      toast.error(
        `Receipt PDF failed: ${message}`,
      );
    } finally {
      setIsDownloading(false);
    }
  };

  // ---------------------------------------------------------
  // Calculate subtotal
  // ---------------------------------------------------------

  const calculatedSubTotal =
    receiptData.subTotal !== undefined
      ? receiptData.subTotal
      : receiptData.items.reduce(
          (acc, item) => acc + item.subtotal,
          0,
        );

  // ---------------------------------------------------------
  // Calculate discount
  // ---------------------------------------------------------

  const discountAmount =
    receiptData.discount !== undefined
      ? receiptData.discount
      : Math.max(
          0,
          calculatedSubTotal -
            receiptData.totalAmount,
        );

  const warrantyConditions =
    receiptData.warrantyConditions
      ?.map((condition) => condition.trim())
      .filter(Boolean) ?? [];

  return (
    <div className="flex flex-col items-center">
      {/* Receipt actions */}
      <div className="w-[80mm] mb-4 flex justify-center">
        <button
          type="button"
          onClick={handleDownloadReceipt}
          disabled={isDownloading}
          className="w-full rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDownloading
            ? "Generating PDF..."
            : "Download Receipt PDF"}
        </button>
      </div>

      {/* Printable Receipt Container */}
      <div
        id="thermal-receipt"
        className="w-[80mm] p-2 bg-white text-black font-mono text-[11px] leading-tight select-none"
      >
        {/* Header - Shop Info */}
        <div className="text-center space-y-0.5 mb-2">
          {activeShop.name && (
            <h1 className="text-sm font-bold uppercase tracking-wider">
              {activeShop.name}
            </h1>
          )}

          {activeShop.address && (
            <p className="text-[10px] text-zinc-600">
              {activeShop.address}
            </p>
          )}

          {activeShop.city && (
            <p className="text-[10px] text-zinc-600">
              {activeShop.city}
            </p>
          )}

          {activeShop.phone && (
            <p className="text-[10px] text-zinc-600">
              Phone: {activeShop.phone}
            </p>
          )}

          {activeShop.alternativePhone && (
            <p className="text-[10px] text-zinc-600">
              Alternative:{" "}
              {activeShop.alternativePhone}
            </p>
          )}

          {activeShop.email && (
            <p className="text-[10px] text-zinc-600">
              {activeShop.email}
            </p>
          )}

          {activeShop.website && (
            <p className="text-[10px] text-zinc-600">
              {activeShop.website}
            </p>
          )}
        </div>

        <div className="border-b border-black border-dashed my-1" />

        {/* Invoice & Date/Time */}
        <div className="space-y-0.5 text-[10px] mb-2">
          <div className="flex justify-between items-center">
            <span className="font-semibold">
              Inv: {receiptData.invoiceNumber}
            </span>

            <span>
              {new Date(
                receiptData.createdAt ||
                  Date.now(),
              ).toLocaleString()}
            </span>
          </div>

          <div className="border-b border-black border-dotted my-1" />

          <div className="flex justify-between">
            <span>Customer:</span>

            <span className="font-semibold">
              {receiptData.customer?.name ||
                "Walk-in"}
            </span>
          </div>

          {receiptData.customer?.phone && (
            <div className="flex justify-between">
              <span>Phone:</span>

              <span>
                {receiptData.customer.phone}
              </span>
            </div>
          )}

          {receiptData.customer?.address && (
            <div className="flex justify-between">
              <span>Address:</span>

              <span className="text-right truncate max-w-[150px]">
                {receiptData.customer.address}
              </span>
            </div>
          )}

          <div className="flex justify-between">
            <span>Served By:</span>

            <span>
              {receiptData.soldBy?.name ||
                "Staff"}
            </span>
          </div>
        </div>

        <div className="border-b border-black border-dashed my-1" />

        {/* Items Table Header */}
        <div className="flex justify-between font-bold border-b border-black pb-1 mb-1 text-[10px]">
          <span className="w-5/12">
            ITEM
          </span>

          <span className="w-2/12 text-center">
            QTY/KG/Ltr
          </span>

          <span className="w-2/12 text-right">
            PRICE
          </span>

          <span className="w-3/12 text-right">
            TOTAL
          </span>
        </div>

        {/* Items */}
        <div className="space-y-1.5 mb-2">
          {receiptData.items?.map(
            (item, idx) => {
              const hasWarranty =
                item.warrantyMonths !==
                  undefined &&
                item.warrantyMonths > 0;

              return (
                <div
                  key={idx}
                  className="flex flex-col text-[10px] border-b border-gray-100 pb-1"
                >
                  <div className="flex justify-between items-start">
                    <span className="w-5/12 truncate pr-1 font-medium">
                      {item.product?.name}
                    </span>

                    <span className="w-2/12 text-center">
                      {item.quantity}
                    </span>

                    <span className="w-2/12 text-right">
                      {item.unitPrice}
                    </span>

                    <span className="w-3/12 text-right font-semibold">
                      {item.subtotal}
                    </span>
                  </div>

                  {hasWarranty && (
                    <div className="text-[9px] text-zinc-500 italic mt-0.5">
                      Warranty:{" "}
                      {item.warrantyMonths}{" "}
                      Month(s)
                    </div>
                  )}
                </div>
              );
            },
          )}
        </div>

        <div className="border-b border-black border-dashed my-1" />

        {/* Summary */}
        <div className="space-y-1 text-[10px] mb-2">
          <div className="flex justify-between">
            <span>Subtotal:</span>

            <span>
              BDT{" "}
              {calculatedSubTotal.toLocaleString()}
            </span>
          </div>

          {discountAmount > 0 && (
            <div className="flex justify-between text-zinc-700">
              <span>Discount:</span>

              <span>
                - BDT{" "}
                {discountAmount.toLocaleString()}
              </span>
            </div>
          )}

          <div className="flex justify-between border-t border-black border-dotted pt-1">
            <span>Total Amount:</span>

            <span className="font-bold">
              BDT{" "}
              {receiptData.totalAmount?.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between">
            <span>Paid Amount:</span>

            <span>
              BDT{" "}
              {receiptData.paidAmount?.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between font-bold border-t border-black pt-1 mt-1">
            <span>Due Amount:</span>

            <span>
              BDT{" "}
              {receiptData.dueAmount?.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Due Commitment */}
        {receiptData.dueAmount > 0 &&
          receiptData.dueCommitmentMonths && (
            <div className="text-[10px] text-center border border-black border-dashed p-1 rounded my-2 bg-zinc-50">
              <span className="font-semibold">
                Due Commitment:{" "}
              </span>

              <span>
                To be paid within{" "}
                {
                  receiptData.dueCommitmentMonths
                }{" "}
                Month(s).
              </span>
            </div>
          )}

        {/* Warranty Conditions / Limitations */}
        {warrantyConditions.length > 0 && (
          <div className="border-t border-black border-dashed pt-1.5 mt-2 text-[9px] text-zinc-800 space-y-0.5">
            <p className="font-bold uppercase tracking-tight">
              Warranty Conditions:
            </p>
            <ol className="list-decimal list-inside space-y-0.5 leading-snug">
              {warrantyConditions.map((condition, idx) => (
                <li key={`${idx}-${condition}`}>
                  {condition}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-[10px] space-y-1 mt-4 pt-2 border-t border-black border-dashed">
          <p className="font-semibold">
            {activeShop.receiptFooter ||
              "Thank you for your purchase!"}
          </p>

          <div className="text-[8px]">
            <p>
              Developed by Hossain Rabbi
              (hossainrabbi.vercel.app)
            </p>
          </div>
        </div>
      </div>

      {/* Existing print CSS */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }

          #thermal-receipt,
          #thermal-receipt * {
            visibility: visible;
          }

          #thermal-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 80mm;
            margin: 0;
            padding: 4mm;
          }

          @page {
            size: 80mm auto;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}