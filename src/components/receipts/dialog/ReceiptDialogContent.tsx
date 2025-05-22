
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
    setSeller?: (value: SellerType) => void;
  };
  clientData?: {
    clientName: string;
    clientPhone: string;
    clientAddress: string;
    observation: string;
    seller?: SellerType;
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
  const [clientName, setClientName] = useState(receipt?.client_name || "");
  const [clientPhone, setClientPhone] = useState(receipt?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(receipt?.client_address || "");
  const [observation, setObservation] = useState(receipt?.observation || "");

  // Pass client data to parent component's submit handler
  const handleSubmit = (formData: any) => {
    const enrichedFormData = {
      ...formData,
      client_name: clientName,
      client_phone: clientPhone,
      client_address: clientAddress,
      observation,
      seller: clientData?.seller // Add the seller field from clientData
    };
    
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
          setObservation
        }}
        clientData={clientData || {
          clientName,
          clientPhone,
          clientAddress,
          observation
        }}
      />
    </div>
  );
};

export default ReceiptDialogContent;
