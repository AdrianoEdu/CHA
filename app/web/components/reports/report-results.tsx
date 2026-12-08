// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import * as XLSX from "xlsx";
import { toast } from "react-toastify";
import { i18n } from "@/app/web/constants/i18n";

type ReportCell = string | number;

export type ReportColumn = {
  key: string;
  label: string;
  format?: (value: ReportCell) => string;
};

export type ReportRow = Record<string, ReportCell>;

export type ReportSummaryItem = {
  label: string;
  value: string;
};

type ReportResultsProps = {
  title: string;
  columns: ReportColumn[];
  rows: ReportRow[];
  summary?: ReportSummaryItem[];
  emptyMessage?: string;
};

const ReportKey = i18n["Pt-Br"].Screen.Reports;

function createFileName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ReportResults({
  title,
  columns,
  rows,
  summary = [],
  emptyMessage = ReportKey.messages.noRows,
}: Readonly<ReportResultsProps>) {
  const handleExportExcel = () => {
    try {
      const worksheetRows = [
        ...summary.map(({ label, value }) => [label, value]),
        ...(summary.length ? [[]] : []),
        columns.map(({ label }) => label),
        ...rows.map((row) => columns.map(({ key }) => row[key] ?? "")),
      ];
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetRows);
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        title.slice(0, 31) || "Relatório",
      );
      XLSX.writeFile(workbook, `${createFileName(title) || "relatorio"}.xlsx`);
    } catch (error) {
      console.error("Erro ao exportar relatório para Excel:", error);
      toast.error(ReportKey.messages.exportExcelError);
    }
  };

  return (
    <section className="report-print-area rounded-lg bg-white p-4 shadow">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }

          .report-print-area,
          .report-print-area * {
            visibility: visible !important;
          }

          .report-print-area {
            position: absolute;
            inset: 0;
            width: 100%;
            box-shadow: none !important;
          }

          .report-no-print {
            display: none !important;
          }

          .report-table-scroll {
            overflow: visible !important;
          }
        }
      `}</style>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-gray-800">{title}</h2>

        <div className="report-no-print flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!rows.length}
            onClick={handleExportExcel}
            className="rounded-md bg-green-700 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {ReportKey.actions.excel}
          </button>
          <button
            type="button"
            disabled={!rows.length}
            onClick={() => window.print()}
            className="rounded-md bg-gray-700 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {ReportKey.actions.pdf}
          </button>
        </div>
      </div>

      {summary.length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {summary.map((item) => (
            <div key={item.label} className="rounded-md bg-gray-50 p-3">
              <p className="text-sm text-gray-600">{item.label}</p>
              <p className="mt-1 font-semibold text-gray-900">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="report-table-scroll overflow-x-auto">
        {rows.length ? (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-300 bg-gray-50">
                {columns.map((column) => (
                  <th key={column.key} className="whitespace-nowrap px-3 py-2">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={`${String(row.id ?? "")}-${index}`}
                  className="border-b border-gray-200 last:border-0"
                >
                  {columns.map((column) => {
                    const value = row[column.key] ?? "";

                    return (
                      <td key={column.key} className="px-3 py-2">
                        {column.format ? column.format(value) : value}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="py-8 text-center text-gray-500">{emptyMessage}</p>
        )}
      </div>
    </section>
  );
}
