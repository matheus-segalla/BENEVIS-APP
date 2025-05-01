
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
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  products,
  customers,
  totalOutstanding,
  monthlyMetrics,
  reportData,
  reportPeriod,
  setReportPeriod
}) => {
  return (
    <>
      <div className="grid md:grid-cols-4 gap-4">
        <StatCard 
          to="/produtos"
          title="Total de Produtos"
          value={products.length}
        />
        <StatCard 
          to="/clientes"
          title="Total de Clientes"
          value={customers.length}
        />
        <StatCard 
          to="/contas"
          title="Saldo de Contas"
          value={formatCurrency(totalOutstanding)}
        />
        <StatCard 
          to="/vendas"
          title="Total de Vendas (Mês)"
          value={formatCurrency(monthlyMetrics.value)}
        />
      </div>

      <PeriodReport 
        reportData={reportData} 
        reportPeriod={reportPeriod}
        setReportPeriod={setReportPeriod}
      />
    </>
  );
};

export default DashboardOverview;
