
import React, { useState } from "react";
import { useData } from "@/context/DataContext";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ReceiptItemSelector from "./ReceiptItemSelector";
import ReceiptItemsList from "./ReceiptItemsList";
import ReceiptFooter from "./ReceiptFooter";
import type { Receipt, ReceiptItem } from "@/types/receipts";

type ReceiptFormProps = {
  receipt?: Receipt;
  onSubmit: (formData: any, items: ReceiptItem[]) => void;
  isSubmitting?: boolean;
};

const ReceiptForm: React.FC<ReceiptFormProps> = ({
  receipt,
  onSubmit,
  isSubmitting = false,
}) => {
  const { products } = useData();
  
  const [clientName, setClientName] = useState(receipt?.client_name || "");
  const [clientPhone, setClientPhone] = useState(receipt?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(receipt?.client_address || "");
  const [observation, setObservation] = useState(receipt?.observation || "");
  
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
    
    const formData = {
      client_name: clientName,
      client_phone: clientPhone,
      client_address: clientAddress,
      receipt_date: new Date(),
      total,
      observation,
    };
    
    onSubmit(formData, items);
  };
  
  return (
    <form id="receipt-form" onSubmit={handleSubmit} className="space-y-6">
      {/* Client Information (Optional) */}
      <div className="bg-background border rounded-md p-4 space-y-4">
        <h3 className="font-medium text-lg">Informações do Cliente (Opcional)</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="client_name">Nome do Cliente</Label>
            <Input
              id="client_name"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Nome do cliente (opcional)"
            />
          </div>
          
          <div>
            <Label htmlFor="client_phone">Telefone</Label>
            <Input
              id="client_phone"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="Telefone (opcional)"
            />
          </div>
        </div>
        
        <div>
          <Label htmlFor="client_address">Endereço</Label>
          <Input
            id="client_address"
            value={clientAddress}
            onChange={(e) => setClientAddress(e.target.value)}
            placeholder="Endereço (opcional)"
          />
        </div>
      </div>
      
      {/* Product Selection */}
      <div className="bg-background border rounded-md p-4 space-y-4">
        <h3 className="font-medium text-lg">Itens do Recibo</h3>
        
        <ReceiptItemSelector products={products} onAddItem={addItem} />
        
        <ReceiptItemsList
          items={items}
          products={products}
          onRemoveItem={removeItem}
          onUpdateItem={updateItem}
        />
      </div>
      
      {/* Observations */}
      <div className="bg-background border rounded-md p-4">
        <Label htmlFor="observation">Observações</Label>
        <Textarea
          id="observation"
          value={observation}
          onChange={(e) => setObservation(e.target.value)}
          placeholder="Observações sobre o recibo (opcional)"
          className="h-24 mt-2"
        />
      </div>
      
      {/* Footer with total and submit button */}
      <ReceiptFooter
        total={total}
        receipt={receipt}
        isSubmitting={isSubmitting}
      />
    </form>
  );
};

export default ReceiptForm;
