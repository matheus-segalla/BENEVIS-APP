
import React from "react";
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
    setSeller: (value: SellerType) => void;  // Make this required
  };
  clientData?: {
    clientName: string;
    clientPhone: string;
    clientAddress: string;
    observation: string;
    seller: SellerType;  // Make this required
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
  
  console.log("ReceiptDialogContent initialized with seller:", initialSeller, 
    "receipt seller:", receipt?.seller,
    "clientData seller:", clientData?.seller);

  // Pass client data to parent component's submit handler
  const handleSubmit = (formData: any) => {
    // Get seller from clientData or from form submission
    const currentSeller = onClientDataChange ? clientData?.seller : formData.seller;
    
    console.log("ReceiptDialogContent - handleSubmit with seller:", currentSeller);
    
    const enrichedFormData = {
      ...formData,
      client_name: onClientDataChange ? clientData?.clientName : formData.client_name,
      client_phone: onClientDataChange ? clientData?.clientPhone : formData.client_phone,
      client_address: onClientDataChange ? clientData?.clientAddress : formData.client_address,
      observation: onClientDataChange ? clientData?.observation : formData.observation,
      seller: currentSeller // Ensure seller is included
    };
    
    console.log("ReceiptDialogContent - submitting with enriched data:", {
      clientName: enrichedFormData.client_name,
      seller: enrichedFormData.seller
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
