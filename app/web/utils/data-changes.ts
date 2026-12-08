"use client";

import { useEffect, useRef } from "react";

export type DataResource =
  | "bank"
  | "customer"
  | "employee"
  | "financial-category"
  | "account"
  | "received-check"
  | "employee-advance"
  | "payment"
  | "recurring-payment"
  | "bank-statement"
  | "cash-book"
  | "employee-vacation";

export type DataChangeEventDetail = {
  resource: DataResource;
  origin: DataChangeOrigin;
};

export const DATA_CHANGED_EVENT = "cha:data-changed";

export type DataChangeOrigin = "mutation" | "quick-create";

export function publishDataChange(
  resourcePath: string,
  origin: DataChangeOrigin = "mutation",
): void {
  if (typeof window === "undefined") return;

  const resource = resourcePath
    .split("?")[0]
    .split("/")
    .filter(Boolean)[0] as DataResource | undefined;

  if (!resource) return;

  const knownResources: DataResource[] = [
    "bank",
    "customer",
    "employee",
    "financial-category",
    "account",
    "received-check",
    "employee-advance",
    "payment",
    "recurring-payment",
    "bank-statement",
    "cash-book",
    "employee-vacation",
  ];

  if (!knownResources.includes(resource)) return;

  window.dispatchEvent(
    new CustomEvent<DataChangeEventDetail>(DATA_CHANGED_EVENT, {
      detail: { resource, origin },
    }),
  );
}

export function useRefreshOnDataChange(
  resource: DataResource,
  refresh: () => void | Promise<void>,
  origin: DataChangeOrigin | "all" = "all",
): void {
  const refreshRef = useRef(refresh);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    const handleDataChange = (event: Event) => {
      const { detail } = event as CustomEvent<DataChangeEventDetail>;
      if (detail?.resource !== resource) return;
      if (origin !== "all" && detail.origin !== origin) return;

      Promise.resolve(refreshRef.current()).catch((error: unknown) => {
        console.error(`Erro ao atualizar dados de ${resource}:`, error);
      });
    };

    window.addEventListener(DATA_CHANGED_EVENT, handleDataChange);
    return () => window.removeEventListener(DATA_CHANGED_EVENT, handleDataChange);
  }, [origin, resource]);
}
