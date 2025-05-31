
import React from "react";
import { Input } from "@/components/ui/input";

interface CustomersSearchFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const CustomersSearchFilter: React.FC<CustomersSearchFilterProps> = ({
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

export default CustomersSearchFilter;
