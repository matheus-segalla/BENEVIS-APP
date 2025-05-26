
import React, { useEffect } from "react";
import ReceiptForm from "../ReceiptForm";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { SellerType } from "@/components/shared/SellerSelect";

type ReceiptDialogContentProps = {
  receipt?: Receipt;
  onSubmit: (formData: any) => Promise<void>;
  isSubmitting: boolean;
  items?: ReceiptItem[];
  addItem?: (item: Omit<ReceiptItem, "id">) => boolean;
  removeItem?: (index: number) => boolean;
  updateItem?: (index: number, updated: Partial<ReceiptItem>) => void;
  onClientDataChange?: {
    setClientName: (value: string) => void;
    setClientPhone: (value: string) => void;
    setClientAddress: (value: string) => void;
    setObservation: (value: string) => void;
    setSeller: (value: SellerType) => void;
  };
  clientData?: {
    clientName: string;
    clientPhone: string;
    clientAddress: string;
    observation: string;
    seller: SellerType;
  };
};

const ReceiptDialogContent: React.FC<ReceiptDialogContentProps> = ({
  receipt,
  onSubmit,
  isSubmitting,
  items = [],
  addItem = () => false,
  removeItem = () => false,
  updateItem = () => {},
  onClientDataChange,
  clientData
}) => {
  // Log when data changes for debugging
  useEffect(() => {
    console.log("=== RECEIPT DIALOG CONTENT - DATA CHANGE ===");
    console.log("Receipt provided:", !!receipt);
    console.log("Items count:", items.length);
    console.log("Client data provided:", !!clientData);
    console.log("onClientDataChange provided:", !!onClientDataChange);
    
    if (clientData) {
      console.log("Current client data:", {
        clientName: clientData.clientName,
        clientPhone: clientData.clientPhone,
        clientAddress: clientData.clientAddress,
        observation: clientData.observation,
        seller: clientData.seller
      });
    }
  }, [receipt, clientData, items, onClientDataChange]);

  // Simplified submit handler - let the form and parent handle data preparation
  const handleSubmit = (formData: any, receiptItems: ReceiptItem[]) => {
    console.log("=== RECEIPT DIALOG CONTENT - HANDLE SUBMIT ===");
    console.log("Form data received from ReceiptForm:", formData);
    console.log("Receipt items:", receiptItems.length);
    
    // Just pass through the form data - parent will handle enrichment
    return onSubmit(formData);
  };

  return (
    <div className="flex-1 overflow-auto px-6 pb-6">
      <ReceiptForm
        receipt={receipt}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        hideSubmitButtons={true}
        items={items}
        onAddItem={addItem}
        onRemoveItem={removeItem}
        onUpdateItem={updateItem}
        onClientDataChange={onClientDataChange}
        clientData={clientData}
      />
    </div>
  );
};

export default ReceiptDialogContent;
