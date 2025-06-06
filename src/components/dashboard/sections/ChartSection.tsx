
import React from "react";
import { BarChart3 } from "lucide-react";
import ConsolidatedMonthSelector from "../ConsolidatedMonthSelector";
import SellerCombinedPerformanceChart from "../SellerCombinedPerformanceChart";

interface ChartSectionProps {
  selectedMonth?: Date;
  onMonthChange: (month: Date | undefined) => void;
  selectedYear: number;
  onYearChange: (year: number) => void;
  showHistorical: boolean;
  onShowHistorical: () => void;
  onBackToCurrentMonth: () => void;
  sellerMetrics: any[];
  showValues: boolean;
}

const ChartSection: React.FC<ChartSectionProps> = ({
  selectedMonth,
  onMonthChange,
  selectedYear,
  onYearChange,
  showHistorical,
  onShowHistorical,
  onBackToCurrentMonth,
  sellerMetrics,
  showValues
}) => {
  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <BarChart3 className="h-6 w-6 text-green-600" />
        <div>
          <h3 className="text-xl font-semibold text-green-900">Análise de Desempenho por Vendedor</h3>
          <p className="text-sm text-green-700">Os controles abaixo afetam apenas os gráficos de vendedores</p>
        </div>
      </div>

      {/* Seletor consolidado de período - Controles do Gráfico */}
      <ConsolidatedMonthSelector 
        selectedMonth={selectedMonth}
        onMonthChange={onMonthChange}
        selectedYear={selectedYear}
        onYearChange={onYearChange}
        showHistorical={showHistorical}
        onShowHistorical={onShowHistorical}
        onBackToCurrentMonth={onBackToCurrentMonth}
      />

      {/* Seller Performance Chart */}
      <div className="mt-6">
        <SellerCombinedPerformanceChart 
          sellerMetrics={sellerMetrics}
          showValues={showValues}
          selectedMonth={selectedMonth}
          isHistorical={showHistorical}
        />
      </div>
    </div>
  );
};

export default ChartSection;
