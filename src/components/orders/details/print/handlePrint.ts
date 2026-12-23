
import React from "react";
import { BASE_PRINT_STYLES, printHtmlDocument } from "@/lib/printHtml";

export const handlePrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (!printRef.current) return;

  printHtmlDocument({
    title: "Pedido - BENEVIS",
    styles: BASE_PRINT_STYLES,
    bodyHtml: printRef.current.innerHTML,
  });
};
