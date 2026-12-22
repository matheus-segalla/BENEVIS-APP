
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SELLER_OPTIONS, type SellerName } from "@/constants/business";

export type SellerType = SellerName | null;

interface SellerSelectProps {
  value: SellerType;
  onChange: (value: SellerType) => void;
  className?: string;
  label?: string;
  showLabel?: boolean;
}

const SellerSelect: React.FC<SellerSelectProps> = ({ 
  value, 
  onChange, 
  className = "",
  label = "Vendedor",
  showLabel = false
}) => {
  return (
    <div className={className}>
      {showLabel && <Label htmlFor="seller" className="text-sm font-medium">{label}</Label>}
      <Select 
        value={value || undefined} 
        onValueChange={(val) => onChange(val as SellerType)}
      >
        <SelectTrigger id="seller" className="w-full">
          <SelectValue placeholder="Selecionar vendedor" />
        </SelectTrigger>
        <SelectContent className="bg-white">
          {SELLER_OPTIONS.map((seller) => (
            <SelectItem key={seller.value} value={seller.value}>
              {seller.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default SellerSelect;
