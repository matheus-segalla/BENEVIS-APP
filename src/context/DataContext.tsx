
import React from "react";
import { DataContextType } from "@/types/context";
import { DataProvider } from "./DataProvider";

const DataContext = React.createContext<DataContextType | undefined>(undefined);

export { DataContext, DataProvider };

export const useData = () => {
  const context = React.useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};
