import React from "react";
import { IDataProvider } from "./dataProvider";
import { MockProvider } from "../providers/mockProvider";

// Singleton instance
export const provider = new MockProvider();

// React Context
export const DataProviderContext = React.createContext<IDataProvider>(provider);

export const useDataProvider = () => {
  const context = React.useContext(DataProviderContext);
  if (!context) {
    throw new Error("useDataProvider must be used within a DataProviderContext");
  }
  return context;
};
