
import React from "react";
import OrderHistoryToggle from "@/components/orders/OrderHistoryToggle";
import SearchBar from "@/components/orders/SearchBar";

type OrdersFiltersProps = {
  activePeriod: 'today' | 'recent' | 'all';
  onPeriodChange: (period: 'today' | 'recent' | 'all') => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
};

const OrdersFilters = ({ 
  activePeriod, 
  onPeriodChange,
  searchTerm,
  setSearchTerm
}: OrdersFiltersProps) => {
  return (
    <div className="space-y-4">
      <OrderHistoryToggle 
        activePeriod={activePeriod}
        onPeriodChange={onPeriodChange}
      />
      
      <SearchBar 
        searchTerm={searchTerm} 
        setSearchTerm={setSearchTerm}
        placeholder="Buscar por nome do cliente..."
      />
    </div>
  );
};

export default OrdersFilters;
