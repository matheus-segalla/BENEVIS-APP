
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type SellerType = 'matheus' | 'marcos' | 'vinicius' | 'alexandre' | null;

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
  console.log("SellerSelect: Renderizando com valor:", value);
  
  const handleValueChange = (val: string) => {
    const sellerValue = val as SellerType;
    console.log("SellerSelect: Mudança de valor para:", sellerValue);
    onChange(sellerValue);
  };

  return (
    <div className={className}>
      {showLabel && <Label htmlFor="seller" className="text-sm font-medium">{label}</Label>}
      <Select 
        value={value || undefined} 
        onValueChange={handleValueChange}
      >
        <SelectTrigger id="seller" className="w-full bg-white">
          <SelectValue placeholder="Selecionar vendedor" />
        </SelectTrigger>
        <SelectContent className="bg-white z-50">
          <SelectItem value="matheus">Matheus</SelectItem>
          <SelectItem value="marcos">Marcos</SelectItem>
          <SelectItem value="vinicius">Vinicius</SelectItem>
          <SelectItem value="alexandre">Alexandre</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default SellerSelect;
