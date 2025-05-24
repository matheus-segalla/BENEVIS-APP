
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
  // Initialize with receipt.seller or null as default (changed from 'matheus')
  const [seller, setSeller] = useState<SellerType>(receipt?.seller || null);
  
  // Log initial values for debugging
  useEffect(() => {
    console.log("useReceiptFormLogic initialized with:", {
      clientName: receipt?.client_name || clientData?.clientName || "",
      clientPhone: receipt?.client_phone || clientData?.clientPhone || "",
      clientAddress: receipt?.client_address || clientData?.clientAddress || "",
      observation: receipt?.observation || clientData?.observation || "",
      seller: receipt?.seller || clientData?.seller || null
    });
  }, [receipt, clientData]);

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
    // Determine which source to use for each field - external clientData or internal state
    const currentClientName = onClientDataChange ? clientData?.clientName : clientName;
    const currentClientPhone = onClientDataChange ? clientData?.clientPhone : clientPhone;
    const currentClientAddress = onClientDataChange ? clientData?.clientAddress : clientAddress;
    const currentObservation = onClientDataChange ? clientData?.observation : observation;
    const currentSeller = onClientDataChange && clientData?.seller !== undefined ? clientData.seller : seller;
    
    const formData = {
      client_name: currentClientName,
      client_phone: currentClientPhone,
      client_address: currentClientAddress,
      receipt_date: new Date(),
      observation: currentObservation,
      seller: currentSeller
    };

    // Log form data before submission for debugging
    console.log("Preparing receipt form data:", {
      clientName: formData.client_name,
      clientPhone: formData.client_phone,
      clientAddress: formData.client_address,
      observation: formData.observation,
      seller: formData.seller
    });
    
    return formData;
  };

  // Handle client data changes with parent control if available
  const handleClientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("Client name changed to:", value);
    if (onClientDataChange) {
      onClientDataChange.setClientName(value);
    } else {
      setClientName(value);
    }
  };

  const handleClientPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("Client phone changed to:", value);
    if (onClientDataChange) {
      onClientDataChange.setClientPhone(value);
    } else {
      setClientPhone(value);
    }
  };

  const handleClientAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("Client address changed to:", value);
    if (onClientDataChange) {
      onClientDataChange.setClientAddress(value);
    } else {
      setClientAddress(value);
    }
  };

  const handleObservationChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    console.log("Observation changed to:", value);
    if (onClientDataChange) {
      onClientDataChange.setObservation(value);
    } else {
      setObservation(value);
    }
  };

  const handleSellerChange = (value: SellerType) => {
    console.log("Seller changed to:", value);
    if (onClientDataChange) {
      onClientDataChange.setSeller(value);
    } else {
      setSeller(value);
    }
  };

  return {
    clientName: onClientDataChange && clientData?.clientName !== undefined ? clientData.clientName : clientName,
    clientPhone: onClientDataChange && clientData?.clientPhone !== undefined ? clientData.clientPhone : clientPhone,
    clientAddress: onClientDataChange && clientData?.clientAddress !== undefined ? clientData.clientAddress : clientAddress,
    observation: onClientDataChange && clientData?.observation !== undefined ? clientData.observation : observation,
    seller: onClientDataChange && clientData?.seller !== undefined ? clientData.seller : seller,
    validateForm,
    prepareFormData,
    handleClientNameChange,
    handleClientPhoneChange,
    handleClientAddressChange,
    handleObservationChange,
    handleSellerChange
  };
};
