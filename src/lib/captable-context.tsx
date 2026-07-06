"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import {
  shareClasses as seedShareClasses,
  shareholders as seedShareholders,
  issuances as seedIssuances,
  type ShareClass,
  type Shareholder,
  type Issuance,
  type TransferRecord,
  type EsopPlan,
  type Employee,
  type Grant,
  type ExerciseEvent,
} from "@/lib/captable-data";

type CaptableContextValue = {
  shareClasses: ShareClass[];
  setShareClasses: React.Dispatch<React.SetStateAction<ShareClass[]>>;
  shareholders: Shareholder[];
  setShareholders: React.Dispatch<React.SetStateAction<Shareholder[]>>;
  issuances: Issuance[];
  setIssuances: React.Dispatch<React.SetStateAction<Issuance[]>>;
  transfers: TransferRecord[];
  addTransfer: (input: {
    fromShareholderId: string;
    toShareholderId: string;
    toName?: string;
    classId: string;
    originalCertNo: string;
    shares: number;
    value: number;
    date: string;
    remarks?: string;
  }) => void;
  esopPlans: EsopPlan[];
  setEsopPlans: React.Dispatch<React.SetStateAction<EsopPlan[]>>;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  grants: Grant[];
  setGrants: React.Dispatch<React.SetStateAction<Grant[]>>;
  exercises: ExerciseEvent[];
  setExercises: React.Dispatch<React.SetStateAction<ExerciseEvent[]>>;
  syncExerciseToCaptable: (exerciseId: string) => void;
};

const CaptableContext = createContext<CaptableContextValue | null>(null);

export function CaptableProvider({ children }: { children: ReactNode }) {
  const [shareClasses, setShareClasses] = useState<ShareClass[]>(seedShareClasses);
  const [shareholders, setShareholders] = useState<Shareholder[]>(seedShareholders);
  const [issuances, setIssuances] = useState<Issuance[]>(seedIssuances);
  const [transfers, setTransfers] = useState<TransferRecord[]>([]);
  const [esopPlans, setEsopPlans] = useState<EsopPlan[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [grants, setGrants] = useState<Grant[]>([]);
  const [exercises, setExercises] = useState<ExerciseEvent[]>([]);

  const addTransfer: CaptableContextValue["addTransfer"] = (input) => {
    setShareholders((prev) => {
      let next = prev;
      const fromIdx = next.findIndex((s) => s.id === input.fromShareholderId);
      if (fromIdx === -1) return prev;
      const fromHolder = next[fromIdx];
      const cert = fromHolder.allotments.find((a) => a.certNo === input.originalCertNo);
      if (!cert || cert.shares < input.shares) return prev;

      const newCertNo = `SC-${Date.now()}`;
      const remaining = cert.shares - input.shares;

      next = next.map((s) => {
        if (s.id !== fromHolder.id) return s;
        const otherAllotments = s.allotments.filter((a) => a.certNo !== input.originalCertNo);
        const keptAllotment = remaining > 0 ? [{ ...cert, shares: remaining }] : [];
        return { ...s, allotments: [...otherAllotments, ...keptAllotment] };
      });

      let toId = input.toShareholderId;
      const existingTo = next.find((s) => s.id === toId);
      if (existingTo) {
        next = next.map((s) =>
          s.id === toId
            ? {
                ...s,
                allotments: [
                  ...s.allotments,
                  { certNo: newCertNo, shares: input.shares, price: cert.price, date: input.date },
                ],
              }
            : s
        );
      } else {
        toId = `sh-${Date.now()}`;
        next = [
          ...next,
          {
            id: toId,
            folio: `SH-${String(next.length + 1).padStart(4, "0")}`,
            name: input.toName || "New Shareholder",
            type: "Individual",
            category: "Public",
            pan: "",
            email: "",
            mobile: "",
            classId: input.classId,
            allotments: [{ certNo: newCertNo, shares: input.shares, price: cert.price, date: input.date }],
          },
        ];
      }

      setTransfers((t) => [
        {
          id: `tr-${Date.now()}`,
          date: input.date,
          fromShareholderId: fromHolder.id,
          fromName: fromHolder.name,
          toShareholderId: toId,
          toName: input.toName || next.find((s) => s.id === toId)?.name || "",
          classId: input.classId,
          originalCertNo: input.originalCertNo,
          newCertNo,
          shares: input.shares,
          value: input.value,
          remarks: input.remarks,
        },
        ...t,
      ]);

      return next.filter((s) => s.allotments.length > 0);
    });
  };

  const syncExerciseToCaptable = (exerciseId: string) => {
    const exercise = exercises.find((e) => e.id === exerciseId);
    if (!exercise || exercise.syncedToCaptable) return;
    const grant = grants.find((g) => g.id === exercise.grantId);
    const employee = employees.find((emp) => emp.id === exercise.employeeId);
    const plan = grant ? esopPlans.find((p) => p.id === grant.planId) : undefined;
    if (!grant || !employee || !plan) return;

    let holder = shareholders.find((s) => s.email === employee.email && employee.email);
    const certNo = `SC-${Date.now()}`;
    const newIssuanceAllottee = {
      shareholderId: "",
      name: employee.name,
      shares: exercise.optionsExercised,
      price: exercise.exercisePrice,
      certNo,
    };

    if (holder) {
      newIssuanceAllottee.shareholderId = holder.id;
      setShareholders((prev) =>
        prev.map((s) =>
          s.id === holder!.id
            ? { ...s, allotments: [...s.allotments, { certNo, shares: exercise.optionsExercised, price: exercise.exercisePrice, date: exercise.exerciseDate }] }
            : s
        )
      );
    } else {
      const newId = `sh-${Date.now()}`;
      newIssuanceAllottee.shareholderId = newId;
      setShareholders((prev) => [
        ...prev,
        {
          id: newId,
          folio: `SH-${String(prev.length + 1).padStart(4, "0")}`,
          name: employee.name,
          type: "Individual",
          category: "Public",
          pan: "",
          email: employee.email,
          mobile: "",
          classId: plan.classId,
          allotments: [{ certNo, shares: exercise.optionsExercised, price: exercise.exercisePrice, date: exercise.exerciseDate }],
        },
      ]);
    }

    setIssuances((prev) => [
      ...prev,
      {
        id: `iss-${Date.now()}`,
        issuanceNo: `ALT-${String(prev.length + 1).padStart(4, "0")}`,
        date: exercise.exerciseDate,
        classId: plan.classId,
        allottees: [newIssuanceAllottee],
      },
    ]);

    setExercises((prev) => prev.map((e) => (e.id === exerciseId ? { ...e, syncedToCaptable: true } : e)));
  };

  return (
    <CaptableContext.Provider
      value={{
        shareClasses,
        setShareClasses,
        shareholders,
        setShareholders,
        issuances,
        setIssuances,
        transfers,
        addTransfer,
        esopPlans,
        setEsopPlans,
        employees,
        setEmployees,
        grants,
        setGrants,
        exercises,
        setExercises,
        syncExerciseToCaptable,
      }}
    >
      {children}
    </CaptableContext.Provider>
  );
}

export function useCaptable() {
  const ctx = useContext(CaptableContext);
  if (!ctx) throw new Error("useCaptable must be used within CaptableProvider");
  return ctx;
}
