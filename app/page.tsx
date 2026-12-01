// Copyright (c) 2026-02-16
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "./web/providers/AuthProvider";
import useCustomers from "./web/hook/customer";
import useFinancialCategories from "./web/hook/financialCategory";
import useEmployees from "./web/hook/employee";
import useBanks from "./web/hook/bank";

export default function Main() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  //Hook
  const { refetchBanks } = useBanks();
  const { refetchCustomers } = useCustomers();
  const { refetchEmployees } = useEmployees();
  const { refetchFinancialCategories } = useFinancialCategories();
  //

  useEffect(() => {
    handleIsAuthenticated()
  }, [router]);

  const handleIsAuthenticated = async (): Promise<void> => {
    if (await isAuthenticated()) {
      await handleGetUseHooksApp();
    }
  }

  const handleGetUseHooksApp = async (): Promise<void> => {
    await Promise.all([
      refetchBanks(),
      refetchCustomers(),
      refetchEmployees(),
      refetchFinancialCategories(),
    ]);
  }

  return <></>;
}

