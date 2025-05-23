
import { useState } from "react";

type UseDiscountLogicProps = {
  initialDiscount?: number;
  total: number;
};

export const useDiscountLogic = ({ initialDiscount = 0, total }: UseDiscountLogicProps) => {
  const [discount, setDiscount] = useState(initialDiscount);
  
  const handleDiscountChange = (value: number) => {
    setDiscount(value);
  };
  
  // Calculate the final total by subtracting the discount from the total
  const finalTotal = Math.max(0, total - discount);
  
  return {
    discount,
    setDiscount,
    handleDiscountChange,
    finalTotal
  };
};
