// Copyright (c) 2026-11-30
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { useEffect, useSyncExternalStore } from "react";
import { GetBankDto } from "../../dto/bank.dto";
import { bankService } from "../../services/bankService/bankService";
import { useRefreshOnDataChange } from "../../utils/data-changes";

const takeBanks = 100;

let banks: GetBankDto[] = [];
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

const getSnapshot = () => banks;

const getServerSnapshot = () => [] as GetBankDto[];

export const refetchBanks = async (): Promise<void> => {
  if (request) {
    await request;
    return;
  }

  request = (async () => {
    const data: GetBankDto[] = [];
    let skip = 0;
    let count = 0;

    do {
      const response = await bankService.findAll({
        all: true,
        skip,
        take: takeBanks,
        orderBy: { name: "asc" },
      });

      data.push(...response.banks);

      count = response.count;
      skip += takeBanks;
    } while (skip < count);

    banks = data;
    loaded = true;
  })();

  try {
    await request;
  } finally {
    request = null;
    notify();
  }
};

export const clearBanks = (): void => {
  banks = [];
  loaded = false;

  notify();
};

export default function useBanks() {
  const data = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useRefreshOnDataChange("bank", refetchBanks, "mutation");

  useEffect(() => {
    if (!loaded && !request) {
      refetchBanks().catch(() => { });
    }
  }, []);

  return {
    banks: data,
    refetchBanks,
  };
}