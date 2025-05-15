
import React from "react";
import type { Receipt } from "@/types/receipts";

type ReceiptCustomerSectionProps = {
  receipt: Receipt;
};

const ReceiptCustomerSection: React.FC<ReceiptCustomerSectionProps> = ({ receipt }) => {
  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      <div>
        <span className="font-bold">Nome:</span> {receipt.client_name || '-'}
      </div>
      <div>
        <span className="font-bold">Telefone:</span> {receipt.client_phone || '-'}
      </div>
      <div>
        <span className="font-bold">Endereço:</span> {receipt.client_address || '-'}
      </div>
      <div>
        <span className="font-bold">Observações:</span> {receipt.observation || '-'}
      </div>
    </div>
  );
};

export default ReceiptCustomerSection;
