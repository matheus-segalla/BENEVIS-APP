
import React from "react";
import Layout from "@/components/Layout";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import ExecutiveDashboard from "@/components/dashboard/ExecutiveDashboard";
import DataExport from "@/components/system/DataExport";
import ScheduledExport from "@/components/system/ScheduledExport";

const Index = () => {
  const { user } = useAuth();
  
  // Redirect unauthenticated users to login page
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <Layout>
      <div className="container px-4 mx-auto">
        <ExecutiveDashboard />
        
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
