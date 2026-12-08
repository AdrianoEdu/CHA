"use client";

import { createContext, useContext } from "react";
import type { GetAccountDto } from "@/app/web/dto/account.dto";
import type { GetBankDto } from "@/app/web/dto/bank.dto";
import type { GetCustomerDto } from "@/app/web/dto/customer.dto";
import type { EmployeeDto } from "@/app/web/dto/employee.dto";
import type { GetFinancialCategoryDto } from "@/app/web/dto/financial.dto";

export type QuickCreateEntity =
  | "bank"
  | "customer"
  | "employee"
  | "financial-category"
  | "bank-account"
  | "received-check";

export type QuickCreateResult =
  | { entity: "bank"; item: GetBankDto }
  | { entity: "customer"; item: GetCustomerDto }
  | {
      entity: "employee";
      item: Pick<EmployeeDto, "name"> & { id: string };
    }
  | { entity: "financial-category"; item: GetFinancialCategoryDto }
  | { entity: "bank-account"; item: GetAccountDto }
  | {
      entity: "received-check";
      item: { id: string; checkNumber: string };
    };

export type QuickCreateTarget = {
  entity: QuickCreateEntity;
  onCreated: (result: QuickCreateResult) => void;
};

type QuickCreateContextValue = {
  setActiveTarget: (target: QuickCreateTarget | null) => void;
};

export const QuickCreateContext =
  createContext<QuickCreateContextValue | null>(null);

export function useQuickCreateContext() {
  return useContext(QuickCreateContext);
}
