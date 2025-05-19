
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import ExecutiveDashboard from "@/components/dashboard/ExecutiveDashboard";
import DataExport from "@/components/system/DataExport";
import ScheduledExport from "@/components/system/ScheduledExport";
import { useDashboardData } from "@/hooks/dashboard/useDashboardData";

const Index = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [showValues, setShowValues] = useState(true);
  
  // Get dashboard data
  const dashboardData = useDashboardData(selectedDate);
  
  // Redirect unauthenticated users to login page
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <Layout>
      <div className="container px-4 mx-auto">
        <ExecutiveDashboard 
          dashboardData={dashboardData}
          showValues={showValues}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
        />
        
        <div className="mt-8 space-y-6">
          <h2 className="text-2xl font-bold tracking-tight">Sistema de Backup</h2>
          
          <div className="grid gap-6 md:grid-cols-2">
            <DataExport />
            <ScheduledExport />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
