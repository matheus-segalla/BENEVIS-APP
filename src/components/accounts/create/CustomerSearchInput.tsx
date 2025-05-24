
import React from "react";
import { Input } from "@/components/ui/input";

type CustomerSearchInputProps = {
  searchTerm: string;
  onSearchChange: (value: string) => void;
};

const CustomerSearchInput: React.FC<CustomerSearchInputProps> = ({
  searchTerm,
  onSearchChange,
}) => {
  return (
    <Input
      placeholder="Buscar cliente por nome..."
      value={searchTerm}
      onChange={(e) => onSearchChange(e.target.value)}
    />
  );
};

export default CustomerSearchInput;
