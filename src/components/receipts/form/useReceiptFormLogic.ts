
import { useState, useEffect } from "react";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import type { SellerType } from "@/components/shared/SellerSelect";
import { toast } from "sonner";

type UseReceiptFormLogicProps = {
  receipt?: Receipt;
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
    seller?: SellerType;
  };
  items: ReceiptItem[];
};

export const useReceiptFormLogic = ({
  receipt,
  onClientDataChange,
  clientData,
  items
}: UseReceiptFormLogicProps) => {
  // Use either controlled props from parent or internal state
  const [clientName, setClientName] = useState(receipt?.client_name || "");
  const [clientPhone, setClientPhone] = useState(receipt?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(receipt?.client_address || "");
  const [observation, setObservation] = useState(receipt?.observation || "");
  const [discount, setDiscount] = useState(receipt?.discount || 0);
  // Initialize with receipt.seller or null to ensure it's a valid type
  const [seller, setSeller] = useState<SellerType>(receipt?.seller || null);
  
  // Log initial seller value for debugging
  useEffect(() => {
    console.log("useReceiptFormLogic initialized with seller:", receipt?.seller || null);
  }, [receipt]);

  const total = items.reduce((sum, item) => sum + (item.subtotal || 0), 0);

  const validateForm = () => {
    if (items.length === 0) {
      toast.error("Erro", {
        description: "Adicione pelo menos um item ao recibo"
      });
      return false;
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
      return false;
    }
    
    return true;
  };

  const prepareFormData = () => {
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
    console.log("Preparing receipt form data:", {
      clientName: formData.client_name,
      total: formData.total,
      seller: formData.seller
    });
    
    return formData;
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

  return {
    clientName: onClientDataChange ? clientData?.clientName || "" : clientName,
    clientPhone: onClientDataChange ? clientData?.clientPhone || "" : clientPhone,
    clientAddress: onClientDataChange ? clientData?.clientAddress || "" : clientAddress,
    observation: onClientDataChange ? clientData?.observation || "" : observation,
    seller: onClientDataChange && clientData?.seller !== undefined ? clientData.seller : seller,
    discount,
    setDiscount,
    total,
    validateForm,
    prepareFormData,
    handleClientNameChange,
    handleClientPhoneChange,
    handleClientAddressChange,
    handleObservationChange,
    handleSellerChange
  };
};
