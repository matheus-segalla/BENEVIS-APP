
import React, { useState } from "react";
import { useData } from "@/context/DataContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ReceiptItemSelector from "./ReceiptItemSelector";
import ReceiptItemsList from "./ReceiptItemsList";
import ReceiptFooter from "./ReceiptFooter";
import SellerSelect, { SellerType } from "@/components/shared/SellerSelect";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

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
  const {
    products
  } = useData();

  // Use either controlled props from parent or internal state
  const [clientName, setClientName] = useState(receipt?.client_name || "");
  const [clientPhone, setClientPhone] = useState(receipt?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(receipt?.client_address || "");
  const [observation, setObservation] = useState(receipt?.observation || "");
  const [discount, setDiscount] = useState(receipt?.discount || 0);
  // Initialize with receipt.seller or null to ensure it's a valid type
  const [seller, setSeller] = useState<SellerType>(receipt?.seller || null);
  
  // Log initial seller value for debugging
  React.useEffect(() => {
    console.log("ReceiptForm initialized with seller:", receipt?.seller || null);
  }, [receipt]);
  
  // Se não foram fornecidas props externas para gerenciar itens, use o hook interno
  const useInternalItems = !onAddItem || !onRemoveItem || !onUpdateItem;
  
  const total = useInternalItems 
    ? items.reduce((sum, item) => sum + (item.subtotal || 0), 0)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Erro", {
        description: "Adicione pelo menos um item ao recibo"
      });
      return;
    }
    
    // Validate that seller is selected
    const currentSeller = onClientDataChange ? clientData?.seller : seller;
    if (!currentSeller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form validation failed: No seller selected", {
        usingExternalData: !!onClientDataChange,
        currentSeller
      });
      return;
    }
    
    const finalTotal = total - discount;
    const formData = {
      client_name: onClientDataChange ? clientData?.clientName : clientName,
      client_phone: onClientDataChange ? clientData?.clientPhone : clientPhone,
      client_address: onClientDataChange ? clientData?.clientAddress : clientAddress,
      receipt_date: new Date(),
      total: finalTotal,
      discount: discount > 0 ? discount : undefined,
      observation: onClientDataChange ? clientData?.observation : observation,
      seller: onClientDataChange && clientData?.seller !== undefined ? clientData.seller : seller
    };
    
    // Log form data before submission for debugging
    console.log("Submitting receipt form with data:", {
      clientName: formData.client_name,
      total: formData.total,
      seller: formData.seller
    });
    
    onSubmit(formData, items);
  };

  const handleDiscountChange = (value: number) => {
    setDiscount(value);
  };

  const handleAddItem = (item: Omit<ReceiptItem, "id">): boolean => {
    if (onAddItem) {
      return onAddItem(item);
    }
    return false;
  };

  // Handle client data changes with parent control if available
  const handleClientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (onClientDataChange) {
      onClientDataChange.setClientName(value);
    } else {
      setClientName(value);
    }
  };

  const handleClientPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (onClientDataChange) {
      onClientDataChange.setClientPhone(value);
    } else {
      setClientPhone(value);
    }
  };

  const handleClientAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (onClientDataChange) {
      onClientDataChange.setClientAddress(value);
    } else {
      setClientAddress(value);
    }
  };

  const handleObservationChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (onClientDataChange) {
      onClientDataChange.setObservation(value);
    } else {
      setObservation(value);
    }
  };

  const handleSellerChange = (value: SellerType) => {
    console.log("Seller changed to:", value);
    if (onClientDataChange && onClientDataChange.setSeller) {
      onClientDataChange.setSeller(value);
    } else {
      setSeller(value);
    }
  };

  return (
    <form id="receipt-form" onSubmit={handleSubmit} className="space-y-6">
      {/* Client Information (Optional) */}
      <Card className="border-receipt-100 transition-all duration-200 hover:border-receipt-200">
        <CardHeader className="bg-receipt-50 pb-3">
          <CardTitle className="text-lg text-receipt-800">Informações do Cliente e Vendedor</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="client_name" className="text-receipt-800">Nome do Cliente</Label>
              <Input 
                id="client_name" 
                value={onClientDataChange ? clientData?.clientName : clientName} 
                onChange={handleClientNameChange} 
                placeholder="Nome do cliente (opcional)" 
                className="border-receipt-200 focus-visible:ring-receipt-300" 
              />
            </div>
            
            <div>
              <Label htmlFor="client_phone" className="text-receipt-800">Telefone</Label>
              <Input 
                id="client_phone" 
                value={onClientDataChange ? clientData?.clientPhone : clientPhone} 
                onChange={handleClientPhoneChange} 
                placeholder="Telefone (opcional)" 
                className="border-receipt-200 focus-visible:ring-receipt-300" 
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="client_address" className="text-receipt-800">Endereço</Label>
              <Input 
                id="client_address" 
                value={onClientDataChange ? clientData?.clientAddress : clientAddress} 
                onChange={handleClientAddressChange} 
                placeholder="Endereço (opcional)" 
                className="border-receipt-200 focus-visible:ring-receipt-300" 
              />
            </div>

            <div>
              <Label htmlFor="seller" className="text-receipt-800">Vendedor</Label>
              <SellerSelect
                value={onClientDataChange && clientData?.seller !== undefined ? clientData?.seller : seller}
                onChange={handleSellerChange}
                className="w-full"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="observation" className="text-receipt-800">Observações</Label>
            <Textarea 
              id="observation" 
              value={onClientDataChange ? clientData?.observation : observation} 
              onChange={handleObservationChange} 
              placeholder="Observações (opcional)" 
              className="border-receipt-200 focus-visible:ring-receipt-300" 
              rows={2}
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
          <ReceiptItemSelector products={products} onAddItem={onAddItem || (() => false)} />
          
          <ReceiptItemsList 
            items={items} 
            products={products} 
            onRemoveItem={onRemoveItem || (() => false)} 
            onUpdateItem={onUpdateItem || (() => {})} 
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
          onDiscountChange={(value) => setDiscount(value)}
        />
      )}
    </form>
  );
};

export default ReceiptForm;
