
import React from 'react';
import OrderHistoryToggle from './OrderHistoryToggle';
import { Input } from '@/components/ui/input';

type OrdersFiltersProps = {
  activePeriod: 'today' | 'recent' | 'all';
  onPeriodChange: (period: 'today' | 'recent' | 'all') => void;
  searchTerm: string;
  setSearchTerm: (search: string) => void;
};

export default function OrdersFilters({ 
  activePeriod, 
  onPeriodChange,
  searchTerm,
  setSearchTerm
}: OrdersFiltersProps) {
  return (
    <div className="space-y-4">
      <OrderHistoryToggle 
        activePeriod={activePeriod} 
        onPeriodChange={onPeriodChange} 
      />
      
      <div className="relative max-w-sm">
        <Input
          type="search"
          placeholder="Buscar pedidos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 w-full"
        />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 text-gray-500 absolute left-3 top-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>
    </div>
  );
}
