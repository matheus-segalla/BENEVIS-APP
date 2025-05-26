
import React from "react";
import { SellerType } from "@/components/shared/SellerSelect";

type EditReceiptClientHandlersProps = {
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  observation: string;
  seller: SellerType;
  setClientName: (value: string) => void;
  setClientPhone: (value: string) => void;
  setClientAddress: (value: string) => void;
  setObservation: (value: string) => void;
  setSeller: (value: SellerType) => void;
};

export const useEditReceiptClientHandlers = ({
  setClientName,
  setClientPhone,
  setClientAddress,
  setObservation,
  setSeller
}: Pick<EditReceiptClientHandlersProps, 'setClientName' | 'setClientPhone' | 'setClientAddress' | 'setObservation' | 'setSeller'>) => {
  
  // Enhanced client data change handlers with detailed logging
  const handleClientNameChange = (value: string) => {
    console.log("EditReceiptDialog - Client name changed to:", value);
    setClientName(value);
  };

  const handleClientPhoneChange = (value: string) => {
    console.log("EditReceiptDialog - Client phone changed to:", value);
    setClientPhone(value);
  };

  const handleClientAddressChange = (value: string) => {
    console.log("EditReceiptDialog - Client address changed to:", value);
    setClientAddress(value);
  };

  const handleObservationChange = (value: string) => {
    console.log("EditReceiptDialog - Observation changed to:", value);
    setObservation(value);
  };

  const handleSellerChange = (value: SellerType) => {
    console.log("EditReceiptDialog - Seller changed to:", value);
    setSeller(value);
  };

  return {
    handleClientNameChange,
    handleClientPhoneChange,
    handleClientAddressChange,
    handleObservationChange,
    handleSellerChange
  };
};
