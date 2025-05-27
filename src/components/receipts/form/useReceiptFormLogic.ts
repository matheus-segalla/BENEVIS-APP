
import { useState, useEffect, useCallback } from "react";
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
  // Determine if we're in controlled mode
  const isControlled = !!onClientDataChange;
  
  // Use either controlled props from parent or internal state
  const [clientName, setClientName] = useState(receipt?.client_name || "");
  const [clientPhone, setClientPhone] = useState(receipt?.client_phone || "");
  const [clientAddress, setClientAddress] = useState(receipt?.client_address || "");
  const [observation, setObservation] = useState(receipt?.observation || "");
  const [seller, setSeller] = useState<SellerType>(receipt?.seller || null);
  
  // Log initial values for debugging only once
  useEffect(() => {
    console.log("useReceiptFormLogic initialized with:", {
      isControlled,
      clientName: isControlled ? clientData?.clientName : clientName,
      clientPhone: isControlled ? clientData?.clientPhone : clientPhone,
      clientAddress: isControlled ? clientData?.clientAddress : clientAddress,
      observation: isControlled ? clientData?.observation : observation,
      seller: isControlled ? clientData?.seller : seller
    });
  }, [receipt?.id]); // Only run when receipt changes, not on every render

  const validateForm = useCallback(() => {
    if (items.length === 0) {
      toast.error("Erro", {
        description: "Adicione pelo menos um item ao recibo"
      });
      return false;
    }
    
    // Validate that seller is selected - use controlled data if available
    const currentSeller = isControlled && clientData?.seller !== undefined ? clientData.seller : seller;
    if (!currentSeller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form validation failed: No seller selected", {
        usingControlledData: isControlled,
        controlledSeller: clientData?.seller,
        localSeller: seller,
        currentSeller
      });
      return false;
    }
    
    return true;
  }, [items.length, isControlled, clientData?.seller, seller]);

  const prepareFormData = useCallback(() => {
    // Always prioritize controlled data if available (external state management)
    const currentClientName = isControlled && clientData?.clientName !== undefined ? clientData.clientName : clientName;
    const currentClientPhone = isControlled && clientData?.clientPhone !== undefined ? clientData.clientPhone : clientPhone;
    const currentClientAddress = isControlled && clientData?.clientAddress !== undefined ? clientData.clientAddress : clientAddress;
    const currentObservation = isControlled && clientData?.observation !== undefined ? clientData.observation : observation;
    const currentSeller = isControlled && clientData?.seller !== undefined ? clientData.seller : seller;
    
    const formData = {
      client_name: currentClientName,
      client_phone: currentClientPhone,
      client_address: currentClientAddress,
      receipt_date: new Date(),
      observation: currentObservation,
      seller: currentSeller
    };

    // Log form data before submission for debugging
    console.log("useReceiptFormLogic - Preparing form data:", {
      isControlled,
      clientName: formData.client_name,
      clientPhone: formData.client_phone,
      clientAddress: formData.client_address,
      observation: formData.observation,
      seller: formData.seller
    });
    
    return formData;
  }, [isControlled, clientData, clientName, clientPhone, clientAddress, observation, seller]);

  // Handle client data changes with parent control if available - memoized
  const handleClientNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("useReceiptFormLogic - Client name changed to:", value, "controlled:", isControlled);
    if (onClientDataChange) {
      onClientDataChange.setClientName(value);
    } else {
      setClientName(value);
    }
  }, [onClientDataChange, isControlled]);

  const handleClientPhoneChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("useReceiptFormLogic - Client phone changed to:", value, "controlled:", isControlled);
    if (onClientDataChange) {
      onClientDataChange.setClientPhone(value);
    } else {
      setClientPhone(value);
    }
  }, [onClientDataChange, isControlled]);

  const handleClientAddressChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    console.log("useReceiptFormLogic - Client address changed to:", value, "controlled:", isControlled);
    if (onClientDataChange) {
      onClientDataChange.setClientAddress(value);
    } else {
      setClientAddress(value);
    }
  }, [onClientDataChange, isControlled]);

  const handleObservationChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    console.log("useReceiptFormLogic - Observation changed to:", value, "controlled:", isControlled);
    if (onClientDataChange) {
      onClientDataChange.setObservation(value);
    } else {
      setObservation(value);
    }
  }, [onClientDataChange, isControlled]);

  const handleSellerChange = useCallback((value: SellerType) => {
    console.log("useReceiptFormLogic - Seller changed to:", value, "controlled:", isControlled);
    if (onClientDataChange) {
      onClientDataChange.setSeller(value);
    } else {
      setSeller(value);
    }
  }, [onClientDataChange, isControlled]);

  // Return the appropriate values based on whether we're controlled or not
  return {
    clientName: isControlled && clientData?.clientName !== undefined ? clientData.clientName : clientName,
    clientPhone: isControlled && clientData?.clientPhone !== undefined ? clientData.clientPhone : clientPhone,
    clientAddress: isControlled && clientData?.clientAddress !== undefined ? clientData.clientAddress : clientAddress,
    observation: isControlled && clientData?.observation !== undefined ? clientData.observation : observation,
    seller: isControlled && clientData?.seller !== undefined ? clientData.seller : seller,
    validateForm,
    prepareFormData,
    handleClientNameChange,
    handleClientPhoneChange,
    handleClientAddressChange,
    handleObservationChange,
    handleSellerChange
  };
};
