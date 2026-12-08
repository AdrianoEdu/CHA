// Copyright (c) 2026-11-30
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Eduardo Trentin Junior.
// All rights reserved.

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { GetFinancialCategoryDto } from "../../dto/financial.dto";
import { financialCategoryService } from "../../services/financialCategoryService/financialCategoryService";
import { useRefreshOnDataChange } from "../../utils/data-changes";

const takeFinancialCategories = 100;

let financialCategories: GetFinancialCategoryDto[] = [];
let loaded = false;
let request: Promise<void> | null = null;

const listeners = new Set<() => void>();

const subscribe = (callback: () => void) => {
  listeners.add(callback);

  return () => listeners.delete(callback);
};

const notify = () => {
  listeners.forEach((callback) => callback());
};

const getSnapshot = () => financialCategories;

const getServerSnapshot = () => [] as GetFinancialCategoryDto[];

export const refetchFinancialCategories = async (): Promise<void> => {
  if (request) {
    await request;
    return;
  }

  request = (async () => {
    const data: GetFinancialCategoryDto[] = [];
    let skip = 0;
    let count = 0;

    do {
      const response = await financialCategoryService.findAll({
        all: true,
        skip,
        take: takeFinancialCategories,
        orderBy: { name: "asc" },
      });

      data.push(...response.financialCategories);

      count = response.count;
      skip += takeFinancialCategories;
    } while (skip < count);

    financialCategories = data;
    loaded = true;
  })();

  try {
    await request;
  } finally {
    request = null;
    notify();
  }
};

export const clearFinancialCategories = (): void => {
  financialCategories = [];
  loaded = false;

  notify();
};

export default function useFinancialCategories() {
  const data = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useRefreshOnDataChange(
    "financial-category",
    refetchFinancialCategories,
    "mutation",
  );

  useEffect(() => {
    if (!loaded && !request) {
      refetchFinancialCategories().catch(() => { });
    }
  }, []);

  return {
    financialCategories: data,
    refetchFinancialCategories,
  };
}
