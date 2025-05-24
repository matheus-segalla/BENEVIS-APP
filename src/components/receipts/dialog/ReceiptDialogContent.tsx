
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
  // Get seller from receipt or clientData, defaulting to 'matheus' if both are null
  const initialSeller: SellerType = receipt?.seller || (clientData?.seller !== undefined ? clientData.seller : 'matheus');
  
  // Add useEffect to detect when receipt or clientData changes
  useEffect(() => {
    console.log("ReceiptDialogContent received new data:", { 
      receiptProvided: !!receipt,
      itemsCount: items.length,
      clientDataProvided: !!clientData,
      clientName: clientData?.clientName || receipt?.client_name || "",
      clientPhone: clientData?.clientPhone || receipt?.client_phone || "",
      clientAddress: clientData?.clientAddress || receipt?.client_address || "",
      seller: initialSeller
    });
  }, [receipt, clientData, items, initialSeller]);
  
  console.log("ReceiptDialogContent initialized with:", { 
    clientName: clientData?.clientName || receipt?.client_name || "",
    clientPhone: clientData?.clientPhone || receipt?.client_phone || "",
    clientAddress: clientData?.clientAddress || receipt?.client_address || "",
    seller: initialSeller
  });

  // Pass client data to parent component's submit handler
  const handleSubmit = (formData: any, receiptItems: ReceiptItem[]) => {
    // Check if we're using controlled client data from parent or from the form
    const enrichedFormData = {
      ...formData,
      // Only get values from clientData if onClientDataChange is provided, otherwise use form values
      client_name: onClientDataChange ? clientData?.clientName : formData.client_name,
      client_phone: onClientDataChange ? clientData?.clientPhone : formData.client_phone,
      client_address: onClientDataChange ? clientData?.clientAddress : formData.client_address,
      observation: onClientDataChange ? clientData?.observation : formData.observation,
      seller: onClientDataChange ? clientData?.seller : formData.seller
    };
    
    console.log("ReceiptDialogContent - submitting with enriched data:", {
      clientName: enrichedFormData.client_name,
      clientPhone: enrichedFormData.client_phone,
      clientAddress: enrichedFormData.client_address,
      observation: enrichedFormData.observation,
      seller: enrichedFormData.seller,
      total: enrichedFormData.total,
      discount: enrichedFormData.discount
    });
    
    return onSubmit(enrichedFormData);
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
