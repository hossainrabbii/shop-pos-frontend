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

import { fetchProducts } from "@/features/product/product.service";
import { downloadDraftPDF } from "../utils/downloadDraftCostPDF";
import { IShop } from "@/features/shop/shop.type";
import { fetchActiveShop } from "@/features/shop/shop.service";

type SaleFormValues = z.infer<typeof createSaleValidation>;

interface SaleOnlyCustomItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  warrantyMonths: number;
}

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

  // Sale-only custom items (NOT saved to Product catalog)
  const [customSaleItems, setCustomSaleItems] = useState<SaleOnlyCustomItem[]>([]);
  const [customDraft, setCustomDraft] = useState({
    name: "",
    quantity: "1",
    price: "",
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
          setCustomSaleItems([]);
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
  // Sale-only custom item helpers
  // ---------------------------------------------------------

  const handleAddCustomSaleItem = () => {
    const name = customDraft.name.trim();
    const quantity = Number(customDraft.quantity);
    const unitPrice = Number(customDraft.price);
    const warrantyMonths = Math.max(0, Number(customDraft.warrantyMonths || 0));

    if (!name) {
      toast.error("Enter a custom item name (e.g. RC Car).");
      return;
    }
    if (Number.isNaN(quantity) || quantity <= 0) {
      toast.error("Quantity must be greater than 0.");
      return;
    }
    if (Number.isNaN(unitPrice) || unitPrice < 0) {
      toast.error("Enter a valid price.");
      return;
    }

    setCustomSaleItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        quantity,
        unitPrice,
        warrantyMonths,
      },
    ]);

    setCustomDraft({
      name: "",
      quantity: "1",
      price: "",
      warrantyMonths: "0",
    });
  };

  const handleRemoveCustomSaleItem = (id: string) => {
    setCustomSaleItems((prev) => prev.filter((item) => item.id !== id));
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

  const { handleSubmit, watch, reset } = methods;

  const watchedItems = watch("items") || [];
  const watchedDiscount = watch("discount") || 0;
  const watchedPaidAmount = watch("paidAmount") || 0;

  // ---------------------------------------------------------
  // Calculate subtotal (catalog items + sale-only custom items)
  // ---------------------------------------------------------

  const catalogSubtotal = watchedItems.reduce((acc, item) => {
    const product = products.find((p) => p._id === item.productId);
    if (!product) return acc;
    return acc + (product.sellingPrice || 0) * (item.quantity || 1);
  }, 0);

  const customSubtotal = customSaleItems.reduce(
    (acc, item) => acc + item.unitPrice * item.quantity,
    0,
  );

  const subtotal = catalogSubtotal + customSubtotal;

  // ---------------------------------------------------------
  // Calculate gross profit BEFORE discount
  // ---------------------------------------------------------

  const catalogProfit = watchedItems.reduce((acc, item) => {
    const product = products.find((p) => p._id === item.productId);
    if (!product) return acc;
    const quantity = item.quantity || 1;
    const sellingPrice = product.sellingPrice || 0;
    const purchasePrice = product.purchasePrice || 0;
    return acc + (sellingPrice - purchasePrice) * quantity;
  }, 0);

  const grossProfitBeforeDiscount = catalogProfit + customSubtotal;
  const maximumDiscount = Math.max(0, grossProfitBeforeDiscount);
  const grossProfitAfterDiscount = grossProfitBeforeDiscount - watchedDiscount;
  const totalAmount = Math.max(0, subtotal - watchedDiscount);
  const dueAmount = Math.max(0, totalAmount - watchedPaidAmount);

  const buildDraftItems = useCallback(() => {
    const catalogDraft = watchedItems
      .filter((item) => item.productId)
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
      .filter((item): item is NonNullable<typeof item> => item !== null);

    const customDraftRows = customSaleItems.map((item) => ({
      productName: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      warrantyMonths: item.warrantyMonths ?? 0,
      subtotal: item.unitPrice * item.quantity,
    }));

    return [...catalogDraft, ...customDraftRows];
  }, [watchedItems, products, customSaleItems]);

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

    const validCatalogItems = data.items.filter((item) => item.productId);
    if (validCatalogItems.length === 0 && customSaleItems.length === 0) {
      toast.error("Please select a product or add a custom item.");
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

      const payload: Record<string, unknown> = {
        customer: data.customer,
        items: validCatalogItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          warrantyMonths: item.warrantyMonths ?? 0,
        })),
        ...(customSaleItems.length > 0
          ? {
              customItems: customSaleItems.map((item) => ({
                name: item.name,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                warrantyMonths: item.warrantyMonths ?? 0,
              })),
            }
          : {}),
        ...(cleanedConditions.length > 0
          ? { warrantyConditions: cleanedConditions }
          : {}),
        discount: data.discount || 0,
        paidAmount: data.paidAmount,
        ...(data.dueCommitmentMonths !== undefined
          ? { dueCommitmentMonths: data.dueCommitmentMonths }
          : {}),
      };

      const response = await createSaleService(payload as any);

      if (response?.success) {
        toast.success(response?.message || "Sale created successfully!");
        setReceiptData(response.data);
        setIsCompleted(true);
        reset(DEFAULT_SALE_VALUES);
        setCustomSaleItems([]);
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
    const draftItems = buildDraftItems();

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

            {/* Sale-only Custom Item (Not added to catalog) */}
            <section className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Custom Item (This Sale Only)
                </h2>
                <p className="text-xs text-gray-500">
                  Item, qty/unit (kg, ltr, sqrft), price (multiplied by qty),
                  and warranty.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-4">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={customDraft.name}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g., RC Car"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Qty / Unit
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0.01"
                    value={customDraft.quantity}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        quantity: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Price (৳)
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={customDraft.price}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    placeholder="0"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Warranty (Mo)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={customDraft.warrantyMonths}
                    onChange={(e) =>
                      setCustomDraft((prev) => ({
                        ...prev,
                        warrantyMonths: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900/10"
                  />
                </div>

                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="button"
                    onClick={handleAddCustomSaleItem}
                    className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                </div>
              </div>

              {customSaleItems.length > 0 && (
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
                  {customSaleItems.map((item) => {
                    const lineTotal = item.unitPrice * item.quantity;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 bg-gray-50 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {item.quantity} × ৳{item.unitPrice.toLocaleString()} ·
                            Warranty: {item.warrantyMonths} mo
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-semibold text-gray-900">
                            ৳{lineTotal.toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCustomSaleItem(item.id)}
                            aria-label="Remove custom item"
                            className="text-gray-400 hover:text-red-600 p-1 transition cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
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