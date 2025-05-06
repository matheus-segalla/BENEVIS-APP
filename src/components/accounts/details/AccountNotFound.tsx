
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AccountNotFound: React.FC = () => {
  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>Conta não encontrada</CardTitle>
      </CardHeader>
      <CardContent>
        <p>Este cliente não possui uma conta aberta.</p>
      </CardContent>
    </Card>
  );
};

export default AccountNotFound;
