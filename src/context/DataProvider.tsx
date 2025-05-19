
import React, { useState, useCallback } from "react";
import { AuthProvider } from "./AuthProvider";
import { AuthenticatedDataProvider } from "./AuthenticatedDataProvider";

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  
  const handleAuthStateChange = useCallback((isAuth: boolean) => {
    console.log("DataProvider: Atualizando estado de autenticação para:", isAuth ? "Autenticado" : "Não autenticado");
    setIsAuthenticated(isAuth);
  }, []);
  
  return (
    <AuthProvider onAuthenticated={handleAuthStateChange}>
      {isAuthenticated !== null && (
        isAuthenticated 
          ? <AuthenticatedDataProvider>{children}</AuthenticatedDataProvider>
          : children
      )}
    </AuthProvider>
  );
};
