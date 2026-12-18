"use client";

import DraftReceiptView from "@/features/sale/components/DraftReceiptView";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { createSaleService } from "@/features/sale/sale.service";
import { createSaleValidation } from "@/features/sale/sale.validation";
import { Product } from "@/features/sale/sale.type";

import SuccessReceiptView from "@/features/sale/components/SuccessReceiptView";
import CustomerSection from "@/features/sale/components/CustomerSection";
import ProductItemsSection from "@/features/sale/components/ProductItemsSection";
import PaymentSummarySection from "@/features/sale/components/PaymentSummarySection";

import { fetchProducts } from "@/features/product/product.service";
import { downloadDraftPDF } from "../utils/downloadDraftCostPDF";
import { IShop } from "@/features/shop/shop.type";
import { fetchActiveShop } from "@/features/shop/shop.service";

type SaleFormValues = z.infer<typeof createSaleValidation>;

const DEFAULT_SALE_VALUES: SaleFormValues = {
  customer: {
    name: "",
    phone: "",
    address: "",
  },
  items: [
    {
      productId: "",
      quantity: 1,
      warrantyMonths: undefined,
    },
  ],
  discount: 0,
  paidAmount: 0,
};

export default function CreateSaleClient() {
  const router = useRouter();
  const [activeShopId, setActiveShopId] = useState<string | null>(() =>
    typeof window !== "undefined" ? localStorage.getItem("activeShopId") : null,
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [shopInfo, setShopInfo] = useState<IShop | null>(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isCompleted, setIsCompleted] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  const [isDraftView, setIsDraftView] = useState(false);
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);

  // Used when Draft PDF is clicked before the draft receipt
  // has finished rendering.
  const [shouldDownloadDraft, setShouldDownloadDraft] = useState(false);

  useEffect(() => {
    const syncShopId = () => {
      const currentShopId = localStorage.getItem("activeShopId");
      if (!currentShopId) {
        router.replace("/me");
        return;
      }
      setActiveShopId((prev) => {
        if (prev !== currentShopId) {
          setIsCompleted(false);
          setReceiptData(null);
          setIsDraftView(false);
        }
        return currentShopId;
      });
    };

    syncShopId();
    window.addEventListener("storage", syncShopId);
    window.addEventListener("active-shop-changed", syncShopId);
    return () => {
      window.removeEventListener("storage", syncShopId);
      window.removeEventListener("active-shop-changed", syncShopId);
    };
  }, [router]);

  const handleApiError = useCallback(
    (error: any, fallbackMessage: string) => {
      const status = error?.response?.status;
      const message =
        error?.response?.data?.message || error?.message || fallbackMessage;

      if (status === 403 && typeof window !== "undefined") {
        localStorage.removeItem("activeShopId");
        toast.error(message || "No active access to this shop");
        router.replace("/me");
        return;
      }

      toast.error(message);
    },
    [router],
  );

  // ---------------------------------------------------------
  // Fetch products & active shop info
  // ---------------------------------------------------------

  useEffect(() => {
    if (!activeShopId) return;

    const fetchInitialData = async () => {
      try {
        setIsLoadingProducts(true);
        const [productsResponse, shopResponse] = await Promise.all([
          fetchProducts(),
          fetchActiveShop(),
        ]);

        if (productsResponse?.success && Array.isArray(productsResponse.data)) {
          setProducts(productsResponse.data);
        } else {
          setProducts([]);
        }

        if (shopResponse) {
          setShopInfo(shopResponse);
        }
      } catch (error) {
        console.error("Failed to fetch sale page data:", error);
        handleApiError(error, "Failed to load shop products");
      } finally {
        setIsLoadingProducts(false);
      }
    };

    fetchInitialData();
  }, [activeShopId, handleApiError]);

  // ---------------------------------------------------------
  // Form
  // ---------------------------------------------------------

  const methods = useForm<SaleFormValues>({
    resolver: zodResolver(createSaleValidation),
    defaultValues: DEFAULT_SALE_VALUES,
  });

  const { handleSubmit, watch, reset } = methods;

  const watchedItems = watch("items") || [];
  const watchedDiscount = watch("discount") || 0;
  const watchedPaidAmount = watch("paidAmount") || 0;

  // ---------------------------------------------------------
  // Calculate subtotal
  // ---------------------------------------------------------

  const subtotal = watchedItems.reduce((acc, item) => {
    const product = products.find((p) => p._id === item.productId);

    if (!product) return acc;

    return acc + (product.sellingPrice || 0) * (item.quantity || 1);
  }, 0);

  // ---------------------------------------------------------
  // Calculate gross profit BEFORE discount
  // ---------------------------------------------------------

  const grossProfitBeforeDiscount = watchedItems.reduce((acc, item) => {
    const product = products.find((p) => p._id === item.productId);
    if (!product) return acc;
    const quantity = item.quantity || 1;
    const sellingPrice = product.sellingPrice || 0;
    const purchasePrice = product.purchasePrice || 0;
    const itemProfit = (sellingPrice - purchasePrice) * quantity;
    return acc + itemProfit;
  }, 0);
  const maximumDiscount = Math.max(0, grossProfitBeforeDiscount);
  const grossProfitAfterDiscount = grossProfitBeforeDiscount - watchedDiscount;
  const totalAmount = Math.max(0, subtotal - watchedDiscount);
  const dueAmount = Math.max(0, totalAmount - watchedPaidAmount);

  const buildDraftItems = useCallback(() => {
    return watchedItems
      .filter((item) => item.productId)
      .map((item) => {
        const product = products.find((p) => p._id === item.productId);

        if (!product) {
          return null;
        }
        const quantity = item.quantity || 1;
        const unitPrice = product.sellingPrice || 0;
        return {
          productName: product.name,
          quantity,
          unitPrice,
          warrantyMonths: item.warrantyMonths,
          subtotal: unitPrice * quantity,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [watchedItems, products]);

  const generateDraftPDF = useCallback(async () => {
    try {
      setIsGeneratingDraft(true);
      const draftItems = buildDraftItems();

      // No products selected
      if (draftItems.length === 0) {
        toast.error("Please add at least one product.");
        setShouldDownloadDraft(false);
        return;
      }

      // Shop information is required
      if (!shopInfo) {
        toast.error("Shop information is not available. Please try again.");
        setShouldDownloadDraft(false);
        return;
      }
      const receiptElement = document.getElementById("draft-receipt");

      if (!receiptElement) {
        throw new Error(
          "Draft receipt element was not found. Please try again.",
        );
      }

      await downloadDraftPDF({
        shopName: shopInfo.name,
        address: shopInfo.address,
        city: shopInfo.city,
        phone: shopInfo.phone,
        alternativePhone: shopInfo.alternativePhone,
        email: shopInfo.email,
        website: shopInfo.website,
        receiptFooter: shopInfo.receiptFooter,

        items: draftItems,

        subtotal,
        discount: watchedDiscount,
        totalAmount,
      });

      toast.success("Draft PDF downloaded successfully.");

      setShouldDownloadDraft(false);
    } catch (error) {
      console.error("Failed to generate draft PDF:", error);

      const message = error instanceof Error ? error.message : String(error);

      toast.error(`Draft PDF failed: ${message}`);
    } finally {
      setIsGeneratingDraft(false);
    }
  }, [buildDraftItems, shopInfo, subtotal, watchedDiscount, totalAmount]);

  // ---------------------------------------------------------
  // Draft PDF button handler
  // ---------------------------------------------------------

  const handleDraftPDF = useCallback(() => {
    const receiptElement = document.getElementById("draft-receipt");

    if (receiptElement) {
      void generateDraftPDF();
      return;
    }

    setShouldDownloadDraft(true);
    setIsDraftView(true);
  }, [generateDraftPDF]);

  // ---------------------------------------------------------
  // Wait for DraftReceiptView to render
  // ---------------------------------------------------------

  useEffect(() => {
    if (!isDraftView || !shouldDownloadDraft) {
      return;
    }

    let intervalId: ReturnType<typeof setInterval> | null = null;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const checkForReceipt = () => {
      const receiptElement = document.getElementById("draft-receipt");

      if (receiptElement) {
        if (intervalId) {
          clearInterval(intervalId);
        }

        if (timeoutId) {
          clearTimeout(timeoutId);
        }

        setShouldDownloadDraft(false);

        setTimeout(() => {
          void generateDraftPDF();
        }, 100);

        return true;
      }

      return false;
    };

    if (checkForReceipt()) {
      return;
    }

    intervalId = setInterval(() => {
      checkForReceipt();
    }, 100);

    timeoutId = setTimeout(() => {
      if (intervalId) {
        clearInterval(intervalId);
      }

      setShouldDownloadDraft(false);

      toast.error("Draft receipt took too long to load. Please try again.");
    }, 5000);

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [isDraftView, shouldDownloadDraft, generateDraftPDF]);

  // ---------------------------------------------------------
  // Submit actual sale
  // ---------------------------------------------------------

  const onSubmit = async (data: SaleFormValues) => {
    if (data.discount > maximumDiscount) {
      toast.error(
        `Discount cannot exceed BDT ${maximumDiscount.toLocaleString()}. This discount would result in a loss.`,
      );

      return;
    }

    if (grossProfitAfterDiscount < 0) {
      toast.error(
        "This discount would result in a loss. Please reduce the discount.",
      );

      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        customer: data.customer,

        items: data.items.map((item) => ({
          productId: item.productId,

          quantity: item.quantity,

          ...(item.warrantyMonths !== undefined && item.warrantyMonths > 0
            ? {
                warrantyMonths: item.warrantyMonths,
              }
            : {}),
        })),

        discount: data.discount || 0,

        paidAmount: data.paidAmount,

        ...(data.dueCommitmentMonths !== undefined
          ? {
              dueCommitmentMonths: data.dueCommitmentMonths,
            }
          : {}),
      };

      const response = await createSaleService(payload);

      if (response?.success) {
        toast.success(response?.message || "Sale created successfully!");

        setReceiptData(response.data);

        setIsCompleted(true);

        reset(DEFAULT_SALE_VALUES);
      } else {
        toast.warning(response?.message || "Failed to create sale");
      }
    } catch (error: any) {
      console.error("Error creating sale:", error);
      handleApiError(error, "An error occurred while creating the sale.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------------------------------------------------
  // Completed sale receipt
  // ---------------------------------------------------------

  if (isCompleted && receiptData) {
    return (
      <SuccessReceiptView
        receiptData={receiptData}
        onReset={() => {
          setIsCompleted(false);
          setReceiptData(null);
        }}
      />
    );
  }

  // ---------------------------------------------------------
  // Draft receipt view
  // ---------------------------------------------------------

  if (isDraftView) {
    const draftItems = watchedItems
      .map((item) => {
        const product = products.find((p) => p._id === item.productId);

        if (!product) {
          return null;
        }

        const quantity = item.quantity || 1;

        const unitPrice = product.sellingPrice || 0;

        return {
          productName: product.name,
          quantity,
          unitPrice,
          warrantyMonths: item.warrantyMonths,
          subtotal: unitPrice * quantity,
        };
      })
      .filter(Boolean) as {
      productName: string;
      quantity: number;
      unitPrice: number;
      warrantyMonths?: number;
      subtotal: number;
    }[];

    return (
      <DraftReceiptView
        items={draftItems}
        subtotal={subtotal}
        discount={watchedDiscount}
        totalAmount={totalAmount}
        onBack={() => {
          setIsDraftView(false);
          setShouldDownloadDraft(false);
        }}
        onDownload={handleDraftPDF}
        isDownloading={isGeneratingDraft}
      />
    );
  }

  // ---------------------------------------------------------
  // Main sale page
  // ---------------------------------------------------------

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen font-sans">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Sale</h1>

        <p className="text-sm text-gray-500">
          Add customer details, products and payment to generate an invoice.
        </p>
      </div>

      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit, (errors) =>
            console.log("Form Validation Failed:", errors),
          )}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          <div className="lg:col-span-2 space-y-6">
            <CustomerSection />

            <ProductItemsSection
              products={products}
              isLoadingProducts={isLoadingProducts}
            />
          </div>

          <PaymentSummarySection
            subtotal={subtotal}
            totalAmount={totalAmount}
            dueAmount={dueAmount}
            grossProfit={grossProfitAfterDiscount}
            maximumDiscount={maximumDiscount}
            isSubmitting={isSubmitting}
            onDraftPDF={handleDraftPDF}
            isGeneratingDraft={isGeneratingDraft}
          />
        </form>
      </FormProvider>
    </div>
  );
}