"use client";

import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";

interface DraftPDFItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  warrantyMonths?: number;
}

interface DownloadDraftPDFOptions {
  shopName: string;
  address?: string;
  city?: string;
  phone?: string;
  alternativePhone?: string;
  email?: string;
  website?: string;
  receiptFooter?: string;

  items: DraftPDFItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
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
  return `BDT ${amount.toFixed(2)}`;
};

export const downloadDraftPDF = async ({
  shopName,
  address,
  city,
  phone,
  alternativePhone,
  email,
  website,
  receiptFooter,
  items,
  subtotal,
  discount,
  totalAmount,
}: DownloadDraftPDFOptions): Promise<void> => {
  let pdfRoot: HTMLDivElement | null = null;

  try {
    /*
     * Create a completely isolated receipt.
     *
     * We intentionally do NOT capture the existing Tailwind receipt.
     * Tailwind 4 can contain lab()/oklab() colors, which causes the
     * normal html2canvas parser to fail.
     */
    pdfRoot = document.createElement("div");

    pdfRoot.id = "draft-pdf-root";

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

    /*
     * Shop header
     */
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
    });

    shopTitle.textContent = shopName || "YOUR SHOP NAME";

    shopHeader.appendChild(shopTitle);

    if (address) {
      const addressElement = document.createElement("div");

      Object.assign(addressElement.style, {
        fontSize: "10px",
        color: "#333333",
        marginBottom: "2px",
      });

      addressElement.textContent = address;

      shopHeader.appendChild(addressElement);
    }

    if (city) {
      const cityElement = document.createElement("div");

      Object.assign(cityElement.style, {
        fontSize: "10px",
        color: "#333333",
        marginBottom: "2px",
      });

      cityElement.textContent = city;

      shopHeader.appendChild(cityElement);
    }

    if (phone) {
      const phoneElement = document.createElement("div");

      Object.assign(phoneElement.style, {
        fontSize: "10px",
        color: "#333333",
      });

      phoneElement.textContent = `Phone: ${phone}`;

      shopHeader.appendChild(phoneElement);
    }

    if (alternativePhone) {
      const alternativePhoneElement = document.createElement("div");

      Object.assign(alternativePhoneElement.style, {
        fontSize: "10px",
        color: "#333333",
      });

      alternativePhoneElement.textContent =
        `Alternative: ${alternativePhone}`;

      shopHeader.appendChild(alternativePhoneElement);
    }

    if (email) {
      const emailElement = document.createElement("div");

      Object.assign(emailElement.style, {
        fontSize: "10px",
        color: "#333333",
      });

      emailElement.textContent = email;

      shopHeader.appendChild(emailElement);
    }

    if (website) {
      const websiteElement = document.createElement("div");

      Object.assign(websiteElement.style, {
        fontSize: "10px",
        color: "#333333",
      });

      websiteElement.textContent = website;

      shopHeader.appendChild(websiteElement);
    }

    receipt.appendChild(shopHeader);

    /*
     * Draft notice
     */
    const draftNotice = document.createElement("div");

    Object.assign(draftNotice.style, {
      textAlign: "center",
      borderTop: "1px dashed #000000",
      borderBottom: "1px dashed #000000",
      padding: "6px 0",
      marginBottom: "10px",
      fontWeight: "700",
      fontSize: "11px",
    });

    draftNotice.textContent = "DRAFT — NOT A SALE";

    receipt.appendChild(draftNotice);

    /*
     * Items
     */
    items.forEach((item) => {
      const itemContainer = document.createElement("div");

      Object.assign(itemContainer.style, {
        marginBottom: "8px",
        paddingBottom: "6px",
        borderBottom: "1px solid #dddddd",
      });

      const itemName = document.createElement("div");

      Object.assign(itemName.style, {
        fontWeight: "700",
        marginBottom: "2px",
      });

      itemName.textContent = item.productName;

      itemContainer.appendChild(itemName);

      const itemInfo = document.createElement("div");

      Object.assign(itemInfo.style, {
        display: "flex",
        justifyContent: "space-between",
        fontSize: "10px",
      });

      const leftInfo = document.createElement("span");

      leftInfo.textContent =
        `${item.quantity} × ${formatAmount(item.unitPrice)}`;

      const rightInfo = document.createElement("span");

      rightInfo.textContent = formatAmount(item.subtotal);

      itemInfo.appendChild(leftInfo);
      itemInfo.appendChild(rightInfo);

      itemContainer.appendChild(itemInfo);

      if (
        item.warrantyMonths !== undefined &&
        item.warrantyMonths !== null &&
        item.warrantyMonths > 0
      ) {
        const warranty = document.createElement("div");

        Object.assign(warranty.style, {
          fontSize: "9px",
          color: "#555555",
          marginTop: "2px",
        });

        warranty.textContent =
          `Warranty: ${item.warrantyMonths} month${
            item.warrantyMonths === 1 ? "" : "s"
          }`;

        itemContainer.appendChild(warranty);
      }

      receipt.appendChild(itemContainer);
    });

    /*
     * Summary
     */
    const summary = document.createElement("div");

    Object.assign(summary.style, {
      marginTop: "10px",
      paddingTop: "8px",
      borderTop: "1px dashed #000000",
    });

    const addSummaryRow = (
      label: string,
      value: string,
      bold = false,
    ) => {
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

    addSummaryRow("Subtotal", formatAmount(subtotal));

    if (discount > 0) {
      addSummaryRow("Discount", `- ${formatAmount(discount)}`);
    }

    addSummaryRow(
      "Estimated Total",
      formatAmount(totalAmount),
      true,
    );

    summary.appendChild(document.createElement("br"));

    const note = document.createElement("div");

    Object.assign(note.style, {
      textAlign: "center",
      fontSize: "9px",
      color: "#555555",
      marginTop: "4px",
      lineHeight: "1.4",
    });

    note.textContent =
      "This document is not a sales invoice.";

    summary.appendChild(note);

    receipt.appendChild(summary);

    /*
     * Footer
     */
    // if (receiptFooter) {
    //   const footer = document.createElement("div");

    //   Object.assign(footer.style, {
    //     textAlign: "center",
    //     marginTop: "12px",
    //     paddingTop: "8px",
    //     borderTop: "1px dashed #000000",
    //     fontSize: "10px",
    //     color: "#333333",
    //   });

    //   footer.textContent = receiptFooter;

    //   receipt.appendChild(footer);
    // }

    pdfRoot.appendChild(receipt);
    document.body.appendChild(pdfRoot);

    /*
     * Wait for browser layout.
     */
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve();
        });
      });
    });

    await document.fonts.ready;

    /*
     * Capture the isolated receipt.
     *
     * html2canvas-pro supports modern CSS color functions, but this
     * receipt also uses only simple inline colors.
     */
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
      throw new Error("PDF canvas was generated with zero size.");
    }

    const imageData = canvas.toDataURL("image/png", 1.0);

    /*
     * 80mm thermal-receipt style PDF.
     */
    const pdfWidth = 80;

    const pdfHeight =
      (canvas.height / canvas.width) * pdfWidth;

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
      `${sanitizeFilename(shopName)}-draft-calculation.pdf`,
    );
  } catch (error) {
    console.error("Draft PDF generation failed:", error);

    throw error;
  } finally {
    /*
     * Always remove the temporary PDF receipt.
     */
    if (pdfRoot && pdfRoot.parentNode) {
      pdfRoot.parentNode.removeChild(pdfRoot);
    }
  }
};