
import React, { useState } from "react";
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
  // Default to 'matheus' as the initial seller value if not provided
  const initialSeller: SellerType = receipt?.seller || clientData?.seller || 'matheus';
  
  const [clientName, setClientName] = useState(receipt?.client_name || "");
  const [clientPhone, setClientPhone] = useState(receipt?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(receipt?.client_address || "");
  const [observation, setObservation] = useState(receipt?.observation || "");
  const [seller, setSeller] = useState<SellerType>(initialSeller);

  console.log("ReceiptDialogContent initialized with seller:", initialSeller);

  // Pass client data to parent component's submit handler
  const handleSubmit = (formData: any) => {
    const currentSeller = onClientDataChange ? clientData?.seller : seller;
    console.log("ReceiptDialogContent - handleSubmit with seller:", currentSeller);
    
    const enrichedFormData = {
      ...formData,
      client_name: onClientDataChange ? clientData?.clientName : clientName,
      client_phone: onClientDataChange ? clientData?.clientPhone : clientPhone,
      client_address: onClientDataChange ? clientData?.clientAddress : clientAddress,
      observation: onClientDataChange ? clientData?.observation : observation,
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
        onClientDataChange={onClientDataChange || {
          setClientName,
          setClientPhone,
          setClientAddress,
          setObservation,
          setSeller
        }}
        clientData={clientData || {
          clientName,
          clientPhone,
          clientAddress,
          observation,
          seller
        }}
      />
    </div>
  );
};

export default ReceiptDialogContent;
