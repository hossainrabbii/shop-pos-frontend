"use client";

import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";

interface SaleReceiptItem {
  product?: {
    name?: string;
    sku?: string;
  };
  quantity: number;
  unitPrice: number;
  warrantyMonths?: number;
  subtotal: number;
}

interface SaleReceiptData {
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

  items: SaleReceiptItem[];

  subTotal?: number;
  discount?: number;

  totalAmount: number;
  paidAmount: number;
  dueAmount: number;

  dueCommitmentMonths?: number;
}

interface SaleReceiptShopInfo {
  shopName: string;
  address?: string;
  city?: string;
  phone?: string;
  alternativePhone?: string;
  email?: string;
  website?: string;
  receiptFooter?: string;
}

interface DownloadSaleReceiptPDFOptions {
  receiptData: SaleReceiptData;
  shopInfo: SaleReceiptShopInfo;
}

const sanitizeFilename = (value: string) => {
  return (
    value
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 100) || "shop"
  );
};

const formatAmount = (amount: number) => {
  return `BDT ${amount.toLocaleString()}`;
};

export const downloadSaleReceiptPDF = async ({
  receiptData,
  shopInfo,
}: DownloadSaleReceiptPDFOptions): Promise<void> => {
  let pdfRoot: HTMLDivElement | null = null;

  try {
    /*
     * Create a completely isolated receipt.
     *
     * We do not capture the Tailwind receipt directly.
     * This avoids Tailwind 4 lab()/oklab() problems.
     */

    pdfRoot = document.createElement("div");

    pdfRoot.id = "sale-pdf-root";

    Object.assign(pdfRoot.style, {
      position: "absolute",
      left: "0",
      top: "0",
      width: "302px",
      minHeight: "100px",
      padding: "12px",
      background: "#ffffff",
      color: "#000000",
      fontFamily: "Arial, Helvetica, sans-serif",
      fontSize: "11px",
      lineHeight: "1.35",
      boxSizing: "border-box",
      zIndex: "999999",
    });

    const receipt = document.createElement("div");

    Object.assign(receipt.style, {
      width: "100%",
      background: "#ffffff",
      color: "#000000",
      boxSizing: "border-box",
    });

    // ---------------------------------------------------------
    // SHOP HEADER
    // ---------------------------------------------------------

    const shopHeader = document.createElement("div");

    Object.assign(shopHeader.style, {
      textAlign: "center",
      marginBottom: "10px",
    });

    const shopTitle = document.createElement("div");

    Object.assign(shopTitle.style, {
      fontSize: "17px",
      fontWeight: "700",
      marginBottom: "4px",
      textTransform: "uppercase",
    });

    shopTitle.textContent = shopInfo.shopName || "YOUR SHOP NAME";

    shopHeader.appendChild(shopTitle);

    if (shopInfo.address) {
      const address = document.createElement("div");

      Object.assign(address.style, {
        fontSize: "10px",
        color: "#333333",
        marginBottom: "2px",
      });

      address.textContent = shopInfo.address;

      shopHeader.appendChild(address);
    }

    if (shopInfo.city) {
      const city = document.createElement("div");

      Object.assign(city.style, {
        fontSize: "10px",
        color: "#333333",
        marginBottom: "2px",
      });

      city.textContent = shopInfo.city;

      shopHeader.appendChild(city);
    }

    if (shopInfo.phone) {
      const phone = document.createElement("div");

      Object.assign(phone.style, {
        fontSize: "10px",
        color: "#333333",
      });

      phone.textContent = `Phone: ${shopInfo.phone}`;

      shopHeader.appendChild(phone);
    }

    if (shopInfo.alternativePhone) {
      const alternativePhone = document.createElement("div");

      Object.assign(alternativePhone.style, {
        fontSize: "10px",
        color: "#333333",
      });

      alternativePhone.textContent = `Alternative: ${shopInfo.alternativePhone}`;

      shopHeader.appendChild(alternativePhone);
    }

    if (shopInfo.email) {
      const email = document.createElement("div");

      Object.assign(email.style, {
        fontSize: "10px",
        color: "#333333",
      });

      email.textContent = shopInfo.email;

      shopHeader.appendChild(email);
    }

    if (shopInfo.website) {
      const website = document.createElement("div");

      Object.assign(website.style, {
        fontSize: "10px",
        color: "#333333",
      });

      website.textContent = shopInfo.website;

      shopHeader.appendChild(website);
    }

    receipt.appendChild(shopHeader);

    // ---------------------------------------------------------
    // INVOICE HEADER
    // ---------------------------------------------------------

    const separator = document.createElement("div");

    Object.assign(separator.style, {
      borderTop: "1px dashed #000000",
      margin: "6px 0",
    });

    receipt.appendChild(separator);

    const invoiceInfo = document.createElement("div");

    Object.assign(invoiceInfo.style, {
      fontSize: "10px",
      marginBottom: "8px",
    });

    const invoiceRow = document.createElement("div");

    Object.assign(invoiceRow.style, {
      display: "flex",
      justifyContent: "space-between",
      gap: "8px",
    });

    const invoiceNumber = document.createElement("span");

    Object.assign(invoiceNumber.style, {
      fontWeight: "700",
    });

    invoiceNumber.textContent = `Inv: ${receiptData.invoiceNumber}`;

    const date = document.createElement("span");

    date.textContent = new Date(
      receiptData.createdAt || Date.now(),
    ).toLocaleString();

    invoiceRow.appendChild(invoiceNumber);
    invoiceRow.appendChild(date);

    invoiceInfo.appendChild(invoiceRow);

    receipt.appendChild(invoiceInfo);

    // ---------------------------------------------------------
    // CUSTOMER
    // ---------------------------------------------------------

    const customerSeparator = document.createElement("div");

    Object.assign(customerSeparator.style, {
      borderTop: "1px dotted #000000",
      margin: "6px 0",
    });

    receipt.appendChild(customerSeparator);

    const customerSection = document.createElement("div");

    Object.assign(customerSection.style, {
      fontSize: "10px",
      marginBottom: "8px",
    });

    const addCustomerRow = (label: string, value: string, bold = false) => {
      const row = document.createElement("div");

      Object.assign(row.style, {
        display: "flex",
        justifyContent: "space-between",
        gap: "8px",
        marginBottom: "2px",
      });

      const labelElement = document.createElement("span");

      labelElement.textContent = label;

      const valueElement = document.createElement("span");

      Object.assign(valueElement.style, {
        textAlign: "right",
        fontWeight: bold ? "700" : "400",
        maxWidth: "65%",
        overflowWrap: "anywhere",
      });

      valueElement.textContent = value;

      row.appendChild(labelElement);
      row.appendChild(valueElement);

      customerSection.appendChild(row);
    };

    addCustomerRow("Customer:", receiptData.customer?.name || "Walk-in", true);

    if (receiptData.customer?.phone) {
      addCustomerRow("Phone:", receiptData.customer.phone);
    }

    if (receiptData.customer?.address) {
      addCustomerRow("Address:", receiptData.customer.address);
    }

    addCustomerRow("Served By:", receiptData.soldBy?.name || "Staff");

    receipt.appendChild(customerSection);

    // ---------------------------------------------------------
    // ITEMS
    // ---------------------------------------------------------

    const itemsSeparator = document.createElement("div");

    Object.assign(itemsSeparator.style, {
      borderTop: "1px dashed #000000",
      margin: "6px 0",
    });

    receipt.appendChild(itemsSeparator);

    const itemsHeader = document.createElement("div");

    Object.assign(itemsHeader.style, {
      display: "grid",
      gridTemplateColumns: "5fr 1.5fr 2fr 2.5fr",
      gap: "2px",
      fontWeight: "700",
      fontSize: "10px",
      borderBottom: "1px solid #000000",
      paddingBottom: "4px",
      marginBottom: "5px",
    });

    const headerItem = document.createElement("span");
    headerItem.textContent = "ITEM";

    const headerQty = document.createElement("span");
    headerQty.textContent = "QTY/KG/Ltr";
    headerQty.style.textAlign = "center";

    const headerPrice = document.createElement("span");
    headerPrice.textContent = "PRICE";
    headerPrice.style.textAlign = "right";

    const headerTotal = document.createElement("span");
    headerTotal.textContent = "TOTAL";
    headerTotal.style.textAlign = "right";

    itemsHeader.appendChild(headerItem);
    itemsHeader.appendChild(headerQty);
    itemsHeader.appendChild(headerPrice);
    itemsHeader.appendChild(headerTotal);

    receipt.appendChild(itemsHeader);

    receiptData.items?.forEach((item) => {
      const itemContainer = document.createElement("div");

      Object.assign(itemContainer.style, {
        marginBottom: "7px",
        paddingBottom: "5px",
        borderBottom: "1px solid #eeeeee",
      });

      const itemRow = document.createElement("div");

      Object.assign(itemRow.style, {
        display: "grid",
        gridTemplateColumns: "5fr 1.5fr 2fr 2.5fr",
        gap: "2px",
        fontSize: "10px",
      });

      const productName = document.createElement("span");

      Object.assign(productName.style, {
        overflowWrap: "anywhere",
        paddingRight: "2px",
      });

      productName.textContent = item.product?.name || "Product";

      const quantity = document.createElement("span");

      quantity.style.textAlign = "center";
      quantity.textContent = String(item.quantity);

      const unitPrice = document.createElement("span");

      unitPrice.style.textAlign = "right";
      unitPrice.textContent = item.unitPrice.toLocaleString();

      const itemTotal = document.createElement("span");

      Object.assign(itemTotal.style, {
        textAlign: "right",
        fontWeight: "700",
      });

      itemTotal.textContent = item.subtotal.toLocaleString();

      itemRow.appendChild(productName);
      itemRow.appendChild(quantity);
      itemRow.appendChild(unitPrice);
      itemRow.appendChild(itemTotal);

      itemContainer.appendChild(itemRow);

      if (item.warrantyMonths !== undefined && item.warrantyMonths > 0) {
        const warranty = document.createElement("div");

        Object.assign(warranty.style, {
          fontSize: "9px",
          color: "#555555",
          fontStyle: "italic",
          marginTop: "2px",
        });

        warranty.textContent = `Warranty: ${item.warrantyMonths} Month(s)`;

        itemContainer.appendChild(warranty);
      }

      receipt.appendChild(itemContainer);
    });

    // ---------------------------------------------------------
    // SUMMARY
    // ---------------------------------------------------------

    const summarySeparator = document.createElement("div");

    Object.assign(summarySeparator.style, {
      borderTop: "1px dashed #000000",
      margin: "6px 0",
    });

    receipt.appendChild(summarySeparator);

    const calculatedSubTotal =
      receiptData.subTotal !== undefined
        ? receiptData.subTotal
        : receiptData.items.reduce((acc, item) => acc + item.subtotal, 0);

    const discountAmount =
      receiptData.discount !== undefined
        ? receiptData.discount
        : Math.max(0, calculatedSubTotal - receiptData.totalAmount);

    const summary = document.createElement("div");

    Object.assign(summary.style, {
      fontSize: "10px",
      marginBottom: "8px",
    });

    const addSummaryRow = (label: string, value: string, bold = false) => {
      const row = document.createElement("div");

      Object.assign(row.style, {
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "4px",
        fontWeight: bold ? "700" : "400",
      });

      const labelElement = document.createElement("span");
      labelElement.textContent = label;

      const valueElement = document.createElement("span");
      valueElement.textContent = value;

      row.appendChild(labelElement);
      row.appendChild(valueElement);

      summary.appendChild(row);
    };

    addSummaryRow("Subtotal:", formatAmount(calculatedSubTotal));

    if (discountAmount > 0) {
      addSummaryRow("Discount:", `- ${formatAmount(discountAmount)}`);
    }

    addSummaryRow("Total Amount:", formatAmount(receiptData.totalAmount), true);

    addSummaryRow("Paid Amount:", formatAmount(receiptData.paidAmount));

    addSummaryRow("Due Amount:", formatAmount(receiptData.dueAmount), true);

    receipt.appendChild(summary);

    // ---------------------------------------------------------
    // DUE COMMITMENT
    // ---------------------------------------------------------

    if (receiptData.dueAmount > 0 && receiptData.dueCommitmentMonths) {
      const dueBox = document.createElement("div");

      Object.assign(dueBox.style, {
        textAlign: "center",
        border: "1px dashed #000000",
        padding: "6px",
        margin: "8px 0",
        fontSize: "10px",
      });

      dueBox.textContent =
        `Due Commitment: To be paid within ` +
        `${receiptData.dueCommitmentMonths} Month(s).`;

      receipt.appendChild(dueBox);
    }

    // ---------------------------------------------------------
    // FOOTER
    // ---------------------------------------------------------

    const footer = document.createElement("div");

    Object.assign(footer.style, {
      textAlign: "center",
      marginTop: "12px",
      paddingTop: "8px",
      borderTop: "1px dashed #000000",
      fontSize: "10px",
    });

    const footerMessage = document.createElement("div");

    Object.assign(footerMessage.style, {
      fontWeight: "700",
      marginBottom: "6px",
    });

    footerMessage.textContent =
      shopInfo.receiptFooter || "Thank you for your purchase!";

    footer.appendChild(footerMessage);

    // Developer information
    const developerInfo = document.createElement("div");

    Object.assign(developerInfo.style, {
      fontSize: "8px",
      lineHeight: "1.3",
    });

    developerInfo.innerHTML =
      "Developed by Hossain Rabbi<br />" + "(hossainrabbi.vercel.app)";

    footer.appendChild(developerInfo);

    receipt.appendChild(footer);

    // ---------------------------------------------------------
    // BUILD TEMPORARY DOM
    // ---------------------------------------------------------

    pdfRoot.appendChild(receipt);
    document.body.appendChild(pdfRoot);

    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });

    await document.fonts.ready;

    // ---------------------------------------------------------
    // CAPTURE
    // ---------------------------------------------------------

    const canvas = await html2canvas(pdfRoot, {
      scale: 3,
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: false,
      logging: false,

      width: pdfRoot.scrollWidth,
      height: pdfRoot.scrollHeight,

      windowWidth: pdfRoot.scrollWidth,
      windowHeight: pdfRoot.scrollHeight,

      x: 0,
      y: 0,
      scrollX: 0,
      scrollY: 0,
    });

    if (!canvas.width || !canvas.height) {
      throw new Error("Receipt PDF canvas was generated with zero size.");
    }

    const imageData = canvas.toDataURL("image/png", 1.0);

    // ---------------------------------------------------------
    // CREATE 80MM PDF
    // ---------------------------------------------------------

    const pdfWidth = 80;

    const pdfHeight = (canvas.height / canvas.width) * pdfWidth;

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [pdfWidth, pdfHeight],
      compress: true,
    });

    pdf.addImage(
      imageData,
      "PNG",
      0,
      0,
      pdfWidth,
      pdfHeight,
      undefined,
      "FAST",
    );

    pdf.save(
      `${sanitizeFilename(shopInfo.shopName)}-${sanitizeFilename(
        receiptData.invoiceNumber,
      )}-receipt.pdf`,
    );
  } catch (error) {
    console.error("Sale receipt PDF generation failed:", error);

    throw error;
  } finally {
    if (pdfRoot && pdfRoot.parentNode) {
      pdfRoot.parentNode.removeChild(pdfRoot);
    }
  }
};
