
import React, { useState } from "react";
import { useData } from "@/context/DataContext";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ReceiptItemSelector from "./ReceiptItemSelector";
import ReceiptItemsList from "./ReceiptItemsList";
import ReceiptFooter from "./ReceiptFooter";
import type { Receipt, ReceiptItem } from "@/types/receipts";

type ReceiptFormProps = {
  receipt?: Receipt;
  onSubmit: (formData: any, items: ReceiptItem[]) => void;
  isSubmitting?: boolean;
  hideSubmitButtons?: boolean;
};

const ReceiptForm: React.FC<ReceiptFormProps> = ({
  receipt,
  onSubmit,
  isSubmitting = false,
  hideSubmitButtons = false,
}) => {
  const { products } = useData();
  
  const [clientName, setClientName] = useState(receipt?.client_name || "");
  const [clientPhone, setClientPhone] = useState(receipt?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(receipt?.client_address || "");
  const [observation, setObservation] = useState(receipt?.observation || "");
  const [discount, setDiscount] = useState(receipt?.discount || 0);
  
  const {
    items,
    total,
    addItem,
    removeItem,
    updateItem
  } = useReceiptItems(receipt?.items || []);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      alert("Adicione pelo menos um item ao recibo");
      return;
    }
    
    const finalTotal = total - discount;
    
    const formData = {
      client_name: clientName,
      client_phone: clientPhone,
      client_address: clientAddress,
      receipt_date: new Date(),
      total: finalTotal,
      discount: discount > 0 ? discount : undefined,
      observation,
    };
    
    onSubmit(formData, items);
  };
  
  const handleDiscountChange = (value: number) => {
    setDiscount(value);
  };

  const handleAddItem = (item: Omit<ReceiptItem, "id">): boolean => {
    addItem(item);
    return true;
  };
  
  return (
    <form id="receipt-form" onSubmit={handleSubmit} className="space-y-6">
      {/* Client Information (Optional) */}
      <Card className="border-receipt-100 transition-all duration-200 hover:border-receipt-200">
        <CardHeader className="bg-receipt-50 pb-3">
          <CardTitle className="text-lg text-receipt-800">Informações do Cliente (Opcional)</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="client_name" className="text-receipt-800">Nome do Cliente</Label>
              <Input
                id="client_name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nome do cliente (opcional)"
                className="border-receipt-200 focus-visible:ring-receipt-300"
              />
            </div>
            
            <div>
              <Label htmlFor="client_phone" className="text-receipt-800">Telefone</Label>
              <Input
                id="client_phone"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="Telefone (opcional)"
                className="border-receipt-200 focus-visible:ring-receipt-300"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="client_address" className="text-receipt-800">Endereço</Label>
            <Input
              id="client_address"
              value={clientAddress}
              onChange={(e) => setClientAddress(e.target.value)}
              placeholder="Endereço (opcional)"
              className="border-receipt-200 focus-visible:ring-receipt-300"
            />
          </div>
        </CardContent>
      </Card>
      
      {/* Product Selection */}
      <Card className="border-receipt-100 transition-all duration-200 hover:border-receipt-200">
        <CardHeader className="bg-receipt-50 pb-3">
          <CardTitle className="text-lg text-receipt-800">Itens do Recibo</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <ReceiptItemSelector products={products} onAddItem={handleAddItem} />
          
          <ReceiptItemsList
            items={items}
            products={products}
            onRemoveItem={removeItem}
            onUpdateItem={updateItem}
          />
        </CardContent>
      </Card>
      
      {/* Observations */}
      <Card className="border-receipt-100 transition-all duration-200 hover:border-receipt-200">
        <CardHeader className="bg-receipt-50 pb-3">
          <CardTitle className="text-lg text-receipt-800">Observações</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <Textarea
            id="observation"
            value={observation}
            onChange={(e) => setObservation(e.target.value)}
            placeholder="Observações sobre o recibo (opcional)"
            className="h-24 border-receipt-200 focus-visible:ring-receipt-300"
          />
        </CardContent>
      </Card>
      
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
