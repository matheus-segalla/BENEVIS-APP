
import React from "react";
import { DataContextType } from "@/types/context";

// Create the context with undefined as default value
const DataContext = React.createContext<DataContextType | undefined>(undefined);

// Create a custom hook to use the data context
export const useData = () => {
  const context = React.useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};

// Export the DataContext for the DataProvider component
export { DataContext };

// Export the DataProvider from the separate file
export { DataProvider } from "./DataProvider";
