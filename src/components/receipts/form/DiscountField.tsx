
import React from "react";
import { Input } from "@/components/ui/input";
import { BadgePercent } from "lucide-react";

type DiscountFieldProps = {
  discount: number;
  onDiscountChange: (value: number) => void;
  className?: string;
};

const DiscountField: React.FC<DiscountFieldProps> = ({ 
  discount, 
  onDiscountChange,
  className = "" 
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    onDiscountChange(value);
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <BadgePercent size={18} className="text-receipt-600" />
      <Input
        type="number"
        placeholder="Desconto"
        value={discount || ''}
        onChange={handleChange}
        className="w-24 h-8 text-sm border-receipt-200 focus-visible:ring-receipt-400"
        min="0"
        step="0.01"
      />
    </div>
  );
};

export default DiscountField;
