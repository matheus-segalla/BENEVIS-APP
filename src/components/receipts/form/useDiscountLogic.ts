
import { useState } from "react";
import { calculateFinalTotal } from "@/utils/dataUtils";

type UseDiscountLogicProps = {
  initialDiscount?: number;
  total: number;
};

export const useDiscountLogic = ({ initialDiscount = 0, total }: UseDiscountLogicProps) => {
  const [discount, setDiscount] = useState(initialDiscount);
  
  const handleDiscountChange = (value: number) => {
    setDiscount(value);
  };
  
  const finalTotal = calculateFinalTotal(total, discount);
  
  return {
    discount,
    setDiscount,
    handleDiscountChange,
    finalTotal
  };
};
