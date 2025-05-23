
import React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import SellerSelect, { SellerType } from "@/components/shared/SellerSelect";

type ClientInfoSectionProps = {
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  observation: string;
  seller: SellerType;
  onClientNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClientPhoneChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClientAddressChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onObservationChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSellerChange: (value: SellerType) => void;
};

const ClientInfoSection: React.FC<ClientInfoSectionProps> = ({
  clientName,
  clientPhone,
  clientAddress,
  observation,
  seller,
  onClientNameChange,
  onClientPhoneChange,
  onClientAddressChange,
  onObservationChange,
  onSellerChange,
}) => {
  // Log seller value for debugging
  React.useEffect(() => {
    console.log("ClientInfoSection rendered with seller:", seller);
  }, [seller]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="client_name" className="text-receipt-800">Nome do Cliente</Label>
          <Input 
            id="client_name" 
            value={clientName} 
            onChange={onClientNameChange} 
            placeholder="Nome do cliente (opcional)" 
            className="border-receipt-200 focus-visible:ring-receipt-300" 
          />
        </div>
        
        <div>
          <Label htmlFor="client_phone" className="text-receipt-800">Telefone</Label>
          <Input 
            id="client_phone" 
            value={clientPhone} 
            onChange={onClientPhoneChange} 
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
            value={clientAddress} 
            onChange={onClientAddressChange} 
            placeholder="Endereço (opcional)" 
            className="border-receipt-200 focus-visible:ring-receipt-300" 
          />
        </div>

        <div>
          <Label htmlFor="seller" className="text-receipt-800">Vendedor</Label>
          <SellerSelect
            value={seller}
            onChange={onSellerChange}
            className="w-full"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="observation" className="text-receipt-800">Observações</Label>
        <Textarea 
          id="observation" 
          value={observation} 
          onChange={onObservationChange} 
          placeholder="Observações (opcional)" 
          className="border-receipt-200 focus-visible:ring-receipt-300" 
          rows={2}
        />
      </div>
    </div>
  );
};

export default ClientInfoSection;
