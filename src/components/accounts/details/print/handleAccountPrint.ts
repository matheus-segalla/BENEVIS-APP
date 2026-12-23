
import React from "react";
import { BASE_PRINT_STYLES, printHtmlDocument } from "@/lib/printHtml";

export const handleAccountPrint = (printRef: React.RefObject<HTMLDivElement>) => {
  if (!printRef.current) {
    console.error("Referência de impressão não encontrada em handleAccountPrint");
    return;
  }

  printHtmlDocument({
    title: "Extrato de Conta - BENEVIS",
    styles: BASE_PRINT_STYLES,
    bodyHtml: printRef.current.innerHTML,
  });
};
