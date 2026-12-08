// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { DateRangeFilter } from "@/app/web/dto/pagination.dto";

export type ReportDateRange = {
  startDate: string;
  endDate: string;
};

export function parseReportDate(value: Date | string): Date {
  if (value instanceof Date) return value;

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnlyMatch) {
    return new Date(
      Number(dateOnlyMatch[1]),
      Number(dateOnlyMatch[2]) - 1,
      Number(dateOnlyMatch[3]),
    );
  }

  return new Date(value);
}

function toInputDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

export function getDefaultReportDateRange(): ReportDateRange {
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  return {
    startDate: toInputDate(firstDayOfMonth),
    endDate: toInputDate(today),
  };
}

export function createReportDateFilter(
  startDate: string,
  endDate: string,
): DateRangeFilter | undefined {
  const filter: DateRangeFilter = {};

  if (startDate) {
    filter.gte = new Date(`${startDate}T00:00:00`);
  }

  if (endDate) {
    const endExclusive = new Date(`${endDate}T00:00:00`);
    endExclusive.setDate(endExclusive.getDate() + 1);
    filter.lt = endExclusive;
  }

  return Object.keys(filter).length ? filter : undefined;
}

export function formatReportDate(value: Date | string | null | undefined): string {
  if (!value) return "";

  const date = parseReportDate(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("pt-BR");
}

export function formatReportCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function countReportDays(start: Date | string, end: Date | string): number {
  const startDate = parseReportDate(start);
  const endDate = parseReportDate(end);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    endDate < startDate
  ) {
    return 0;
  }

  const startUtc = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
  );
  const endUtc = Date.UTC(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate(),
  );

  return Math.floor((endUtc - startUtc) / 86400000) + 1;
}
