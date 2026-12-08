// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { ReactNode, FormEvent } from "react";
import { toast } from "react-toastify";
import { i18n } from "@/app/web/constants/i18n";

type ReportFilterFormProps = {
  startDate: string;
  endDate: string;
  isLoading: boolean;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onSubmit: () => void;
  children?: ReactNode;
};

const ReportKey = i18n["Pt-Br"].Screen.Reports;
const LoadingText = i18n["Pt-Br"].Screen.UI.Loading;

export default function ReportFilterForm({
  startDate,
  endDate,
  isLoading,
  onStartDateChange,
  onEndDateChange,
  onSubmit,
  children,
}: Readonly<ReportFilterFormProps>) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (startDate && endDate && startDate > endDate) {
      toast.info(ReportKey.messages.invalidDateRange);
      return;
    }

    onSubmit();
  };

  return (
    <form
      className="mb-6 grid grid-cols-1 items-end gap-4 rounded-lg bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-4"
      onSubmit={handleSubmit}
    >
      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        {ReportKey.filters.startDate}
        <input
          type="date"
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
          className="h-10 rounded-md border border-gray-300 px-3 font-normal"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
        {ReportKey.filters.endDate}
        <input
          type="date"
          value={endDate}
          onChange={(event) => onEndDateChange(event.target.value)}
          className="h-10 rounded-md border border-gray-300 px-3 font-normal"
        />
      </label>

      {children}

      <button
        type="submit"
        disabled={isLoading}
        className="h-10 rounded-md bg-blue-default px-4 font-medium text-white disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        {isLoading ? LoadingText : ReportKey.filters.generate}
      </button>
    </form>
  );
}
