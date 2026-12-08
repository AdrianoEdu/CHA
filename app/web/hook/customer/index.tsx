// Copyright (c) 2026-11-30
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { GetCustomerDto } from "../../dto/customer.dto";
import { customerService } from "../../services/customerService/customerService";
import { useRefreshOnDataChange } from "../../utils/data-changes";

const takeCustomers = 100;

let customers: GetCustomerDto[] = [];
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

const getSnapshot = () => customers;

const getServerSnapshot = () => [] as GetCustomerDto[];

export const refetchCustomers = async (): Promise<void> => {
  if (request) {
    await request;
    return;
  }

  request = (async () => {
    const data: GetCustomerDto[] = [];
    let skip = 0;
    let count = 0;

    do {
      const response = await customerService.findAll({
        all: true,
        skip,
        take: takeCustomers,
        orderBy: { name: "asc" },
      });

      data.push(...response.customers);

      count = response.count;
      skip += takeCustomers;
    } while (skip < count);

    customers = data;
    loaded = true;
  })();

  try {
    await request;
  } finally {
    request = null;
    notify();
  }
};

export const clearCustomers = (): void => {
  customers = [];
  loaded = false;

  notify();
};

export default function useCustomers() {
  const data = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useRefreshOnDataChange("customer", refetchCustomers, "mutation");

  useEffect(() => {
    if (!loaded && !request) {
      refetchCustomers().catch(() => { });
    }
  }, []);

  return {
    customers: data,
    refetchCustomers: refetchCustomers,
  };
}