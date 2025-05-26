
import React from "react";
import type { Receipt } from "@/types/receipts";

type ReceiptCustomerSectionProps = {
  receipt: Receipt;
};

const ReceiptCustomerSection: React.FC<ReceiptCustomerSectionProps> = ({ receipt }) => {
  return (
    <div className="mb-6">
      <p className="text-sm">
        <strong>Nome:</strong> {receipt.client_name || '-'} • 
        <strong> Telefone:</strong> {receipt.client_phone || '-'} • 
        <strong> Endereço:</strong> {receipt.client_address || '-'} • 
        <strong> Observações:</strong> {receipt.observation || '-'}
      </p>
    </div>
  );
};

export default ReceiptCustomerSection;
