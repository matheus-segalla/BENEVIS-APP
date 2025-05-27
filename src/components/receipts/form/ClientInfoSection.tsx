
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
  // Log component render with actual values for debugging
  React.useEffect(() => {
    console.log("ClientInfoSection rendered with values:", {
      clientName,
      clientPhone,
      clientAddress,
      observation,
      seller
    });
  }, [clientName, clientPhone, clientAddress, observation, seller]);

  // Enhanced input change handlers with logging
  const handleClientNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("Client name input changed:", e.target.value);
    onClientNameChange(e);
  };

  const handleClientPhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("Client phone input changed:", e.target.value);
    onClientPhoneChange(e);
  };

  const handleClientAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("Client address input changed:", e.target.value);
    onClientAddressChange(e);
  };

  const handleObservationChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    console.log("Observation input changed:", e.target.value);
    onObservationChange(e);
  };

  const handleSellerChange = (value: SellerType) => {
    console.log("Seller select changed:", value);
    onSellerChange(value);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="client_name" className="text-receipt-800">Nome do Cliente</Label>
          <Input 
            id="client_name" 
            value={clientName} 
            onChange={handleClientNameChange} 
            placeholder="Nome do cliente (opcional)" 
            className="border-receipt-200 focus-visible:ring-receipt-300"
          />
        </div>
        
        <div>
          <Label htmlFor="client_phone" className="text-receipt-800">Telefone</Label>
          <Input 
            id="client_phone" 
            value={clientPhone} 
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
            value={clientAddress} 
            onChange={handleClientAddressChange} 
            placeholder="Endereço (opcional)" 
            className="border-receipt-200 focus-visible:ring-receipt-300" 
          />
        </div>

        <div>
          <Label htmlFor="seller" className="text-receipt-800">Vendedor</Label>
          <SellerSelect
            value={seller}
            onChange={handleSellerChange}
            className="w-full"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="observation" className="text-receipt-800">Observações</Label>
        <Textarea 
          id="observation" 
          value={observation} 
          onChange={handleObservationChange} 
          placeholder="Observações (opcional)" 
          className="border-receipt-200 focus-visible:ring-receipt-300" 
          rows={2}
        />
      </div>
    </div>
  );
};

export default ClientInfoSection;
