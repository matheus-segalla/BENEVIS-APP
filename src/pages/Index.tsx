import React from "react";
import ModernLayout from "@/components/ModernLayout";
import MobileHomeGrid from "@/components/mobile/MobileHomeGrid";
import DashboardPageContent from "@/components/dashboard/DashboardPageContent";
import { useIsMobile } from "@/hooks/use-mobile";

const Index = () => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <ModernLayout>
        <MobileHomeGrid />
      </ModernLayout>
    );
  }

  return <DashboardPageContent />;
};

export default Index;
