
import React from "react";
import { Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface DashboardFooterProps {
  currentDate: Date;
}

const DashboardFooter: React.FC<DashboardFooterProps> = ({ currentDate }) => {
  const formattedDate = format(
    currentDate || new Date(),
    "EEEE, d 'de' MMMM 'de' yyyy",
    { locale: ptBR }
  );

  return (
    <div className="text-right text-sm text-muted-foreground">
      <div className="flex items-center justify-end">
        <Calendar className="mr-2 h-4 w-4" />
        <span>{formattedDate}</span>
      </div>
    </div>
  );
};

export default DashboardFooter;
