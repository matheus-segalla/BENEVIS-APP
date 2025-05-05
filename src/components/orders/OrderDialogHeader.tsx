
import React from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useIsMobile } from "@/hooks/use-mobile";

type Seller = {
  id: string;
  name: string;
};

type OrderDialogHeaderProps = {
  title: string;
  isManualClient: boolean;
  onManualClientChange: (checked: boolean) => void;
  selectedSeller: string;
  onSellerChange: (value: string) => void;
  sellers: Seller[];
};

const OrderDialogHeader: React.FC<OrderDialogHeaderProps> = ({
  title,
  isManualClient,
  onManualClientChange,
  selectedSeller,
  onSellerChange,
  sellers,
}) => {
  const isMobile = useIsMobile();
  
  return (
    <div className="flex flex-col gap-4">
      <h3 className={isMobile ? "text-xl font-semibold" : ""}>
        {title}
      </h3>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Label htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} className="text-sm whitespace-nowrap">
              Cliente manual?
            </Label>
            <Switch
              id={isMobile ? "manual-mobile" : "manual-desktop"}
              checked={isManualClient}
              onCheckedChange={onManualClientChange}
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Label htmlFor={isMobile ? "seller-mobile" : "seller-desktop"} className="text-sm whitespace-nowrap">
              Vendedor:
            </Label>
            <Select value={selectedSeller || "Nenhum"} onValueChange={onSellerChange}>
              <SelectTrigger 
                id={isMobile ? "seller-mobile" : "seller-desktop"}
                className="w-[180px]"
              >
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {sellers.map((seller) => (
                  <SelectItem key={seller.id} value={seller.name}>
                    {seller.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDialogHeader;
