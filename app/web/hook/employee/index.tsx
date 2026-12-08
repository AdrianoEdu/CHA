
// Copyright (c) 2026-11-30
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Eduardo Trentin Junior.
// All rights reserved.

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { employeeService } from "../../services/employeeService/employeeService";
import { useRefreshOnDataChange } from "../../utils/data-changes";
import { EmployeeDto } from "../../dto/employee.dto";

const takeEmployees = 100;

let employees: EmployeeDto[] = [];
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

const getSnapshot = () => employees;

const getServerSnapshot = () => [] as EmployeeDto[];

export const refetchEmployees = async (): Promise<void> => {
  if (request) {
    await request;
    return;
  }

  request = (async () => {
    const data: EmployeeDto[] = [];
    let skip = 0;
    let count = 0;

    do {
      const response = await employeeService.findAll({
        all: true,
        skip,
        take: takeEmployees,
        orderBy: { name: "asc" },
      });

      data.push(...response.employee);

      count = response.count;
      skip += takeEmployees;
    } while (skip < count);

    employees = data;
    loaded = true;
  })();

  try {
    await request;
  } finally {
    request = null;
    notify();
  }
};

export const clearEmployees = (): void => {
  employees = [];
  loaded = false;

  notify();
};

export default function useEmployees() {
  const data = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useRefreshOnDataChange("employee", refetchEmployees, "mutation");

  useEffect(() => {
    if (!loaded && !request) {
      refetchEmployees().catch(() => { });
    }
  }, []);

  return {
    employees: data,
    refetchEmployees,
  };
}
