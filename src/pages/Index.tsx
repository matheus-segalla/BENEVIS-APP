
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";
import ExecutiveDashboard from "@/components/dashboard/ExecutiveDashboard";
import { useDashboardData } from "@/hooks/dashboard/useDashboardData";

const Index = () => {
  const { user, loading: authLoading } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [showValues, setShowValues] = useState(true);
  const [dashboardReady, setDashboardReady] = useState(false);
  
  // Get dashboard data
  const dashboardData = useDashboardData(selectedDate);
  
  // Set dashboard as ready after a short delay to prevent flickering
  useEffect(() => {
    if (!authLoading && user) {
      const timer = setTimeout(() => {
        setDashboardReady(true);
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [authLoading, user]);
  
  // Show loading state while authentication is being checked
  if (authLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[80vh]">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-lg font-medium text-gray-700">Verificando autenticação...</p>
          </div>
        </div>
      </Layout>
    );
  }
  
  // Redirect unauthenticated users to login page
  if (!user) {
    console.log("Index: Usuário não autenticado, redirecionando para /auth");
    return <Navigate to="/auth" replace />;
  }

  return (
    <Layout>
      <div className="container px-4 mx-auto">
        {dashboardReady ? (
          <ExecutiveDashboard 
            dashboardData={dashboardData}
            showValues={showValues}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
        ) : (
          <div className="flex items-center justify-center h-[80vh]">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-lg font-medium text-gray-700">Preparando dashboard...</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Index;
