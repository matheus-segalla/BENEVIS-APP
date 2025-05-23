
import React from "react";
import { useData } from "@/context/DataContext";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { SellerType } from "@/components/shared/SellerSelect";
import ReceiptFooter from "./ReceiptFooter";
import FormSection from "./form/FormSection";
import ClientInfoSection from "./form/ClientInfoSection";
import ItemsSection from "./form/ItemsSection";
import { useReceiptFormLogic } from "./form/useReceiptFormLogic";
import { useDiscountLogic } from "./form/useDiscountLogic";

type ReceiptFormProps = {
  receipt?: Receipt;
  onSubmit: (formData: any, items: ReceiptItem[]) => void;
  isSubmitting?: boolean;
  hideSubmitButtons?: boolean;
  items?: ReceiptItem[];
  onAddItem?: (item: Omit<ReceiptItem, "id">) => boolean;
  onRemoveItem?: (index: number) => boolean;
  onUpdateItem?: (index: number, updated: Partial<ReceiptItem>) => void;
  onClientDataChange?: {
    setClientName: (value: string) => void;
    setClientPhone: (value: string) => void;
    setClientAddress: (value: string) => void;
    setObservation: (value: string) => void;
    setSeller: (value: SellerType) => void;  // Made required as per the error
  };
  clientData?: {
    clientName: string;
    clientPhone: string;
    clientAddress: string;
    observation: string;
    seller?: SellerType;
  };
};

const ReceiptForm: React.FC<ReceiptFormProps> = ({
  receipt,
  onSubmit,
  isSubmitting = false,
  hideSubmitButtons = false,
  items = [],
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  onClientDataChange,
  clientData
}) => {
  const { products } = useData();

  // Use our form logic hook for client info and validation
  const {
    clientName,
    clientPhone,
    clientAddress,
    observation,
    seller,
    validateForm,
    prepareFormData,
    handleClientNameChange,
    handleClientPhoneChange,
    handleClientAddressChange,
    handleObservationChange,
    handleSellerChange
  } = useReceiptFormLogic({
    receipt,
    onClientDataChange,
    clientData,
    items
  });

  // Use our new discount logic hook
  const { 
    discount, 
    handleDiscountChange, 
    finalTotal 
  } = useDiscountLogic({ 
    initialDiscount: receipt?.discount || 0,
    total: items.reduce((sum, item) => sum + (item.subtotal || 0), 0)
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    
    const formData = prepareFormData();
    // Add the discount to the form data
    formData.discount = discount > 0 ? discount : undefined;
    formData.total = finalTotal; // Use the calculated final total
    
    onSubmit(formData, items);
  };

  return (
    <form id="receipt-form" onSubmit={handleSubmit} className="space-y-6">
      {/* Client Information and Seller Section */}
      <FormSection title="Informações do Cliente e Vendedor">
        <ClientInfoSection
          clientName={clientName}
          clientPhone={clientPhone}
          clientAddress={clientAddress}
          observation={observation}
          seller={seller}
          onClientNameChange={handleClientNameChange}
          onClientPhoneChange={handleClientPhoneChange}
          onClientAddressChange={handleClientAddressChange}
          onObservationChange={handleObservationChange}
          onSellerChange={handleSellerChange}
        />
      </FormSection>
      
      {/* Receipt Items Section */}
      <FormSection title="Itens do Recibo">
        <ItemsSection
          products={products}
          items={items}
          onAddItem={onAddItem || (() => false)}
          onRemoveItem={onRemoveItem || (() => false)}
          onUpdateItem={onUpdateItem || (() => {})}
        />
      </FormSection>
      
      {/* Footer with total and submit button (only if not hidden) */}
      {!hideSubmitButtons && (
        <ReceiptFooter 
          total={items.reduce((sum, item) => sum + (item.subtotal || 0), 0)}
          receipt={receipt} 
          isSubmitting={isSubmitting} 
          discount={discount} 
          onDiscountChange={handleDiscountChange}
        />
      )}
    </form>
  );
};

export default ReceiptForm;
