
import React from 'react';
import StandardPeriodFilter, { StandardPeriod } from '@/components/shared/StandardPeriodFilter';
import { DateSelector } from '@/components/shared/DateSelector';
import { Input } from '@/components/ui/input';

type OrdersFiltersProps = {
  activePeriod: StandardPeriod;
  onPeriodChange: (period: StandardPeriod) => void;
  searchTerm: string;
  setSearchTerm: (search: string) => void;
  selectedDate: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
};

export default function OrdersFilters({ 
  activePeriod, 
  onPeriodChange,
  searchTerm,
  setSearchTerm,
  selectedDate,
  onDateChange
}: OrdersFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <StandardPeriodFilter 
          currentPeriod={activePeriod} 
          onPeriodChange={onPeriodChange} 
        />
        
        <DateSelector 
          date={selectedDate}
          onDateChange={onDateChange}
          label="Filtrar por data específica"
          className="md:ml-auto"
        />
      </div>
      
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
