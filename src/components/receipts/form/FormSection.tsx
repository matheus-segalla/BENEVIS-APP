
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

type FormSectionProps = {
  title: string;
  children: React.ReactNode;
};

const FormSection: React.FC<FormSectionProps> = ({ title, children }) => {
  return (
    <Card className="border-receipt-100 transition-all duration-200 hover:border-receipt-200">
      <CardHeader className="bg-receipt-50 pb-3">
        <CardTitle className="text-lg text-receipt-800">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {children}
      </CardContent>
    </Card>
  );
};

export default FormSection;
