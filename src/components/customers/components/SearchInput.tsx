
import React from 'react';
import { Input } from "@/components/ui/input";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({ value, onChange }) => {
  return (
    <Input
      placeholder="Buscar cliente por nome..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
};
