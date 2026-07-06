"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  gstins as seedGstins,
  complianceItems as seedComplianceItems,
  type Gstin,
  type ComplianceItem,
} from "@/lib/compliance-data";

type ComplianceContextValue = {
  gstins: Gstin[];
  setGstins: React.Dispatch<React.SetStateAction<Gstin[]>>;
  complianceItems: ComplianceItem[];
  setComplianceItems: React.Dispatch<React.SetStateAction<ComplianceItem[]>>;
};

const ComplianceContext = createContext<ComplianceContextValue | null>(null);

export function ComplianceProvider({ children }: { children: ReactNode }) {
  const [gstins, setGstins] = useState<Gstin[]>(seedGstins);
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>(seedComplianceItems);

  return (
    <ComplianceContext.Provider value={{ gstins, setGstins, complianceItems, setComplianceItems }}>
      {children}
    </ComplianceContext.Provider>
  );
}

export function useCompliance() {
  const ctx = useContext(ComplianceContext);
  if (!ctx) throw new Error("useCompliance must be used within ComplianceProvider");
  return ctx;
}
