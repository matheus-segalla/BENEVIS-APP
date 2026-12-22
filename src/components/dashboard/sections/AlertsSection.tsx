
import React from "react";
import DashboardAlertSection from "../DashboardAlertSection";

interface AlertsSectionProps {
  lowStockProducts: any[];
  overdueAccounts: any[];
  showValues: boolean;
}

const AlertsSection: React.FC<AlertsSectionProps> = ({
  lowStockProducts,
  overdueAccounts,
  showValues
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Stock Alerts */}
      <DashboardAlertSection 
        title="Alertas de Estoque Baixo"
        items={lowStockProducts}
        emptyMessage="Controle de estoque ainda não habilitado"
        valueLabel="Estoque baixo"
        iconColor="text-amber-500"
      />

      {/* Accounts Receivable Alerts */}
      <DashboardAlertSection 
        title="Contas a Receber Próximas"
        items={overdueAccounts}
        emptyMessage="Não há contas a receber pendentes"
        showValues={showValues}
        valueField="balance"
        valueLabel="text-red-500"
        iconColor="text-red-500"
      />
    </div>
  );
};

export default AlertsSection;
