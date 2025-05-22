
import React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type SellerType = 'matheus' | 'marcos' | 'vinicius' | 'alexandre' | null;

interface SellerSelectProps {
  value: SellerType;
  onChange: (value: SellerType) => void;
  className?: string;
  label?: string;
}

const SellerSelect: React.FC<SellerSelectProps> = ({ 
  value, 
  onChange, 
  className = "",
  label = "Vendedor"
}) => {
  // Convert null to "none" for internal component state
  const internalValue = value === null ? "none" : value;

  const handleSellerChange = (newValue: string) => {
    if (newValue === "none") {
      onChange(null);
    } else {
      onChange(newValue as SellerType);
    }
  };

  return (
    <div className={className}>
      <Label htmlFor="seller" className="text-sm font-medium">{label}</Label>
      <Select 
        value={internalValue} 
        onValueChange={handleSellerChange}
      >
        <SelectTrigger id="seller" className="w-full mt-1">
          <SelectValue placeholder="Selecionar vendedor" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Nenhum</SelectItem>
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
