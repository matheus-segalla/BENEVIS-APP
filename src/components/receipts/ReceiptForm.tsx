
import React from "react";
import { useData } from "@/context/DataContext";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { SellerType } from "@/components/shared/SellerSelect";
import ReceiptFooter from "./ReceiptFooter";
import FormSection from "./form/FormSection";
import ClientInfoSection from "./form/ClientInfoSection";
import ItemsSection from "./form/ItemsSection";
import { useReceiptFormLogic } from "./form/useReceiptFormLogic";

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

  // Se não foram fornecidas props externas para gerenciar itens, use o hook interno
  const useInternalItems = !onAddItem || !onRemoveItem || !onUpdateItem;
  
  const {
    clientName,
    clientPhone,
    clientAddress,
    observation,
    seller,
    discount,
    total,
    setDiscount,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    
    const formData = prepareFormData();
    onSubmit(formData, items);
  };

  const handleAddItem = (item: Omit<ReceiptItem, "id">): boolean => {
    if (onAddItem) {
      return onAddItem(item);
    }
    return false;
  };

  const handleDiscountChange = (value: number) => {
    setDiscount(value);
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
          total={total} 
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
