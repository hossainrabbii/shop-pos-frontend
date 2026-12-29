"use client";

import DraftReceiptView from "@/features/sale/components/DraftReceiptView";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, ShieldAlert, Trash2 } from "lucide-react";

import { createSaleService } from "@/features/sale/sale.service";
import { createSaleValidation } from "@/features/sale/sale.validation";
import { Product } from "@/features/sale/sale.type";

import SuccessReceiptView from "@/features/sale/components/SuccessReceiptView";
import CustomerSection from "@/features/sale/components/CustomerSection";
import ProductItemsSection from "@/features/sale/components/ProductItemsSection";
import PaymentSummarySection from "@/features/sale/components/PaymentSummarySection";

import { createProduct, fetchProducts } from "@/features/product/product.service";
import { downloadDraftPDF } from "../utils/downloadDraftCostPDF";
import { IShop } from "@/features/shop/shop.type";
import { fetchActiveShop } from "@/features/shop/shop.service";

type SaleFormValues = z.infer<typeof createSaleValidation>;

const WARRANTY_PRESETS = [
  "Broken device by user — no warranty claim",
  "Water / liquid damage — no warranty claim",
  "Burn / voltage fluctuation — no warranty claim",
  "Tampered or missing seal — no warranty claim",
];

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
      warrantyMonths: 0,
    },
  ],
  warrantyConditions: [],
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

  // Warranty conditions / limitations state
  const [showConditionsBox, setShowConditionsBox] = useState(false);
  const [conditionInput, setConditionInput] = useState("");
  const [warrantyConditions, setWarrantyConditions] = useState<string[]>([]);

  // Inline custom product creator state (persisted to DB)
  const [showCustomProductBox, setShowCustomProductBox] = useState(false);
  const [isCreatingCustomProduct, setIsCreatingCustomProduct] = useState(false);
  const [customProduct, setCustomProduct] = useState({
    name: "",
    sku: "",
    categoryId: "",
    sellingPrice: "",
    purchasePrice: "",
    quantity: "1",
    warrantyMonths: "0",
  });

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
          setWarrantyConditions([]);
          setShowConditionsBox(false);
          setConditionInput("");
          setShowCustomProductBox(false);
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
  // Warranty conditions helpers
  // ---------------------------------------------------------

  const addCondition = useCallback((value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    setWarrantyConditions((prev) => {
      if (prev.length >= 20) {
        toast.error("Maximum 20 conditions allowed per sale.");
        return prev;
      }
      if (prev.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
        return prev;
      }
      return [...prev, trimmed];
    });
  }, []);

  const handleAddCustomCondition = () => {
    if (!conditionInput.trim()) return;
    addCondition(conditionInput);
    setConditionInput("");
    setShowConditionsBox(true);
  };

  const handleUpdateCondition = (index: number, value: string) => {
    setWarrantyConditions((prev) =>
      prev.map((item, idx) => (idx === index ? value : item)),
    );
  };

  const handleRemoveCondition = (index: number) => {
    setWarrantyConditions((prev) => prev.filter((_, idx) => idx !== index));
  };

  // ---------------------------------------------------------
  // Fetch products & active shop info (keep inactive items in list)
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

  const { handleSubmit, watch, reset, getValues, setValue } = methods;

  const watchedItems = watch("items") || [];
  const watchedDiscount = watch("discount") || 0;
  const watchedPaidAmount = watch("paidAmount") || 0;

  // ---------------------------------------------------------
  // Create custom product in DB and add to current sale
  // ---------------------------------------------------------

  const handleCreateCustomProduct = async () => {
    const name = customProduct.name.trim();
    const sellingPrice = Number(customProduct.sellingPrice);
    const purchasePrice = Number(customProduct.purchasePrice || 0);
    const quantity = Math.max(1, Number(customProduct.quantity || 1));
    const warrantyMonths = Math.max(0, Number(customProduct.warrantyMonths || 0));

    if (!name) {
      toast.error("Custom product name is required.");
      return;
    }
    if (Number.isNaN(sellingPrice) || sellingPrice < 0) {
      toast.error("Please enter a valid selling price.");
      return;
    }
    if (Number.isNaN(purchasePrice) || purchasePrice < 0) {
      toast.error("Please enter a valid purchase cost.");
      return;
    }

    try {
      setIsCreatingCustomProduct(true);

      const generatedSku =
        customProduct.sku.trim() || `CUSTOM-${Date.now().toString().slice(-6)}`;

      const payload: Record<string, unknown> = {
        name,
        sku: generatedSku,
        sellingPrice,
        purchasePrice,
        quantity,
        lowStockThreshold: 0,
        isActive: true,
      };

      if (customProduct.categoryId.trim()) {
        payload.categoryId = customProduct.categoryId.trim();
      }

      const res = await createProduct(payload as any);
      const createdProduct: Product | undefined = res?.data;

      if (!createdProduct?._id) {
        toast.error(res?.message || "Could not save custom product.");
        return;
      }

      setProducts((prev) => [createdProduct, ...prev]);

      const currentItems = getValues("items") || [];
      const emptyIndex = currentItems.findIndex((item) => !item.productId);
      const nextItem = {
        productId: createdProduct._id,
        quantity,
        warrantyMonths,
      };

      if (emptyIndex >= 0) {
        const updated = [...currentItems];
        updated[emptyIndex] = nextItem;
        setValue("items", updated, { shouldValidate: true });
      } else {
        setValue("items", [...currentItems, nextItem], {
          shouldValidate: true,
        });
      }

      toast.success(`"${createdProduct.name}" saved to catalog and added.`);
      setCustomProduct({
        name: "",
        sku: "",
        categoryId: "",
        sellingPrice: "",
        purchasePrice: "",
        quantity: "1",
        warrantyMonths: "0",
      });
      setShowCustomProductBox(false);
    } catch (error) {
      handleApiError(error, "Failed to save custom product");
    } finally {
      setIsCreatingCustomProduct(false);
    }
  };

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
          warrantyMonths: item.warrantyMonths ?? 0,
          subtotal: unitPrice * quantity,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [watchedItems, products]);

  const generateDraftPDF = useCallback(async () => {
    try {
      setIsGeneratingDraft(true);
      const draftItems = buildDraftItems();

      if (draftItems.length === 0) {
        toast.error("Please add at least one product.");
        setShouldDownloadDraft(false);
        return;
      }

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
        if (intervalId) clearInterval(intervalId);
        if (timeoutId) clearTimeout(timeoutId);

        setShouldDownloadDraft(false);

        setTimeout(() => {
          void generateDraftPDF();
        }, 100);

        return true;
      }

      return false;
    };

    if (checkForReceipt()) return;

    intervalId = setInterval(checkForReceipt, 100);

    timeoutId = setTimeout(() => {
      if (intervalId) clearInterval(intervalId);
      setShouldDownloadDraft(false);
      toast.error("Draft receipt took too long to load. Please try again.");
    }, 5000);

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isDraftView, shouldDownloadDraft, generateDraftPDF]);

  // ---------------------------------------------------------
  // Submit actual sale
  // ---------------------------------------------------------

  const onSubmit = async (data: SaleFormValues) => {
    const hasInactiveSelection = data.items.some((item) => {
      const prod = products.find((p) => p._id === item.productId);
      return prod && prod.isActive === false;
    });

    if (hasInactiveSelection) {
      toast.error("Inactive products cannot be selected for a sale.");
      return;
    }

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

    const cleanedConditions = Array.from(
      new Set(
        warrantyConditions
          .map((item) => item.trim())
          .filter((item) => item.length > 0),
      ),
    );

    try {
      setIsSubmitting(true);

      const payload = {
        customer: data.customer,
        items: data.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          warrantyMonths: item.warrantyMonths ?? 0,
        })),
        ...(cleanedConditions.length > 0
          ? { warrantyConditions: cleanedConditions }
          : {}),
        discount: data.discount || 0,
        paidAmount: data.paidAmount,
        ...(data.dueCommitmentMonths !== undefined
          ? { dueCommitmentMonths: data.dueCommitmentMonths }
          : {}),
      };

      const response = await createSaleService(payload);

      if (response?.success) {
        toast.success(response?.message || "Sale created successfully!");
        setReceiptData(response.data);
        setIsCompleted(true);
        reset(DEFAULT_SALE_VALUES);
        setWarrantyConditions([]);
        setConditionInput("");
        setShowConditionsBox(false);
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
        if (!product) return null;

        const quantity = item.quantity || 1;
        const unitPrice = product.sellingPrice || 0;

        return {
          productName: product.name,
          quantity,
          unitPrice,
          warrantyMonths: item.warrantyMonths ?? 0,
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

            {/* Quick Custom Product (Saved to DB) */}
            <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">
                    Custom Product
                  </h2>
                  <p className="text-xs text-gray-500">
                    Save an unlisted item to your catalog and add it directly to
                    this invoice.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCustomProductBox((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {showCustomProductBox ? "Hide" : "Add Custom Product"}
                </button>
              </div>

              {showCustomProductBox && (
                <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={customProduct.name}
                      onChange={(e) =>
                        setCustomProduct((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="e.g., Custom Power Cable"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      SKU (Optional)
                    </label>
                    <input
                      type="text"
                      value={customProduct.sku}
                      onChange={(e) =>
                        setCustomProduct((prev) => ({
                          ...prev,
                          sku: e.target.value,
                        }))
                      }
                      placeholder="Auto-generated"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={customProduct.quantity}
                      onChange={(e) =>
                        setCustomProduct((prev) => ({
                          ...prev,
                          quantity: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Selling Price (৳) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={customProduct.sellingPrice}
                      onChange={(e) =>
                        setCustomProduct((prev) => ({
                          ...prev,
                          sellingPrice: e.target.value,
                        }))
                      }
                      placeholder="0"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Purchase Cost (৳)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={customProduct.purchasePrice}
                      onChange={(e) =>
                        setCustomProduct((prev) => ({
                          ...prev,
                          purchasePrice: e.target.value,
                        }))
                      }
                      placeholder="0"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Warranty (Months)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={customProduct.warrantyMonths}
                      onChange={(e) =>
                        setCustomProduct((prev) => ({
                          ...prev,
                          warrantyMonths: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={handleCreateCustomProduct}
                      disabled={isCreatingCustomProduct}
                      className="w-full px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-60 transition cursor-pointer"
                    >
                      {isCreatingCustomProduct ? "Saving..." : "Save & Add"}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Warranty Conditions / Limitations (Optional per sale) */}
            <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">
                      Warranty Conditions / Limitations
                    </h2>
                    <p className="text-xs text-gray-500">
                      Optional notes printed on this invoice (e.g. broken by
                      user or water damage).
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowConditionsBox((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
                >
                  <Plus className="w-4 h-4" />
                  {showConditionsBox ? "Hide" : "Add Limitation"}
                </button>
              </div>

              {(showConditionsBox || warrantyConditions.length > 0) && (
                <div className="mt-4 space-y-3 pt-4 border-t border-gray-100">
                  <div className="flex flex-wrap gap-1.5">
                    {WARRANTY_PRESETS.map((preset) => {
                      const alreadyAdded = warrantyConditions.some(
                        (c) => c.toLowerCase() === preset.toLowerCase(),
                      );
                      return (
                        <button
                          key={preset}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => addCondition(preset)}
                          className="text-xs px-2.5 py-1 rounded-full border border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100 disabled:opacity-40 transition"
                        >
                          + {preset}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={conditionInput}
                      onChange={(e) => setConditionInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomCondition();
                        }
                      }}
                      placeholder="Write a custom condition (e.g. No warranty on adapter)"
                      maxLength={250}
                      className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomCondition}
                      className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition"
                    >
                      Add
                    </button>
                  </div>

                  {warrantyConditions.length > 0 && (
                    <ol className="space-y-2 list-decimal list-inside">
                      {warrantyConditions.map((condition, index) => (
                        <li
                          key={`${index}-${condition}`}
                          className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm"
                        >
                          <span className="text-xs font-semibold text-gray-500 w-5">
                            {index + 1}.
                          </span>
                          <input
                            type="text"
                            value={condition}
                            onChange={(e) =>
                              handleUpdateCondition(index, e.target.value)
                            }
                            maxLength={250}
                            className="flex-1 bg-transparent text-gray-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveCondition(index)}
                            aria-label="Remove condition"
                            className="text-gray-400 hover:text-red-600 p-1 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}
            </section>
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