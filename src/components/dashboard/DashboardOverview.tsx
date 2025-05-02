
import React from "react";
import StatCard from "./StatCard";
import PeriodReport from "./PeriodReport";
import { Calendar, DollarSign, User } from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface DashboardOverviewProps {
  products: any[];
  customers: any[];
  totalOutstanding: number;
  monthlyMetrics: { value: number };
  reportData: any;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  showValues: boolean;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  products,
  customers,
  totalOutstanding,
  monthlyMetrics,
  reportData,
  reportPeriod,
  setReportPeriod,
  showValues
}) => {
  return (
    <>
      <div className="grid md:grid-cols-4 gap-4">
        <StatCard 
          to="/produtos"
          title="Total de Produtos"
          value={products.length}
          blurred={false}
        />
        <StatCard 
          to="/clientes"
          title="Total de Clientes"
          value={customers.length}
          blurred={false}
        />
        <StatCard 
          to="/contas"
          title="Saldo de Contas"
          value={formatCurrency(totalOutstanding)}
          blurred={!showValues}
        />
        <StatCard 
          to="/vendas"
          title="Total de Vendas (Mês)"
          value={formatCurrency(monthlyMetrics.value)}
          blurred={!showValues}
        />
      </div>

      <PeriodReport 
        reportData={reportData} 
        reportPeriod={reportPeriod}
        setReportPeriod={setReportPeriod}
        showValues={showValues}
      />
    </>
  );
};

export default DashboardOverview;
