// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import ReportFilterForm from "@/app/web/components/reports/report-filter-form";
import ComboBox from "@/app/web/components/combobox/combobox";
import ReportResults, {
  ReportColumn,
  ReportRow,
} from "@/app/web/components/reports/report-results";
import { i18n } from "@/app/web/constants/i18n";
import { EmployeeDto } from "@/app/web/dto/employee.dto";
import { GetPaymentDto } from "@/app/web/dto/payment";
import { GetAllEmployeeAdvanceDto } from "@/app/web/dto/employee-advance.dto";
import { PeriodEmployeeVacation } from "@/app/web/dto/emplpoyee-vacation-dto";
import { employeeService } from "@/app/web/services/employeeService/employeeService";
import { paymentService } from "@/app/web/services/paymentService/paymentService";
import { employeeAdvanceService } from "@/app/web/services/employeeAdvanceService/employeeAdvanceService";
import { employeeVacationService } from "@/app/web/services/employeeVacationService/employeeVacationService";
import type { QuickCreateTarget } from "@/app/web/context/quick-create-context";
import { useRefreshOnDataChange } from "@/app/web/utils/data-changes";
import {
  countReportDays,
  createReportDateFilter,
  formatReportCurrency,
  formatReportDate,
  getDefaultReportDateRange,
  parseReportDate,
} from "@/app/web/utils/reports/reporting";

type EmployeeReportTab = "payments" | "advances" | "vacations";

const ReportKey = i18n["Pt-Br"].Screen.Reports;
const initialDateRange = getDefaultReportDateRange();

const paymentColumns: ReportColumn[] = [
  { key: "employee", label: ReportKey.columns.employee },
  { key: "date", label: ReportKey.columns.date },
  { key: "description", label: ReportKey.columns.description },
  { key: "category", label: ReportKey.columns.category },
  {
    key: "amount",
    label: ReportKey.columns.amount,
    format: (value) => formatReportCurrency(Number(value)),
  },
];

const advanceColumns: ReportColumn[] = [
  { key: "employee", label: ReportKey.columns.employee },
  { key: "date", label: ReportKey.columns.date },
  { key: "category", label: ReportKey.columns.category },
  {
    key: "amount",
    label: ReportKey.columns.amount,
    format: (value) => formatReportCurrency(Number(value)),
  },
];

const vacationColumns: ReportColumn[] = [
  { key: "employee", label: ReportKey.columns.employee },
  { key: "startDate", label: ReportKey.columns.vacationStart },
  { key: "endDate", label: ReportKey.columns.vacationEnd },
  { key: "days", label: ReportKey.columns.vacationDays },
];

export default function EmployeeReportPage() {
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [employeeId, setEmployeeId] = useState("");
  const [reportEmployeeName, setReportEmployeeName] = useState("");
  const [startDate, setStartDate] = useState(initialDateRange.startDate);
  const [endDate, setEndDate] = useState(initialDateRange.endDate);
  const [activeTab, setActiveTab] = useState<EmployeeReportTab>("payments");
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [payments, setPayments] = useState<GetPaymentDto[]>([]);
  const [advances, setAdvances] = useState<GetAllEmployeeAdvanceDto[]>([]);
  const [vacationPeriods, setVacationPeriods] = useState<
    PeriodEmployeeVacation[]
  >([]);

  const employeeName =
    employees.find((employee) => employee.id === employeeId)?.name ?? "";
  const dateFilter = useMemo(
    () => createReportDateFilter(startDate, endDate),
    [startDate, endDate],
  );

  const loadEmployees = useCallback(async () => {
    setIsLoadingEmployees(true);

    try {
      const { employee } = await employeeService.findAll({
        all: true,
        take: 1000,
        orderBy: { name: "asc" },
      });
      setEmployees(employee);
    } catch (error) {
      console.error("Erro ao carregar funcionários para o relatório:", error);
      toast.error(ReportKey.messages.loadEmployeesError);
    } finally {
      setIsLoadingEmployees(false);
    }
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  useRefreshOnDataChange("employee", loadEmployees, "quick-create");

  const employeeQuickCreateTarget: QuickCreateTarget = {
    entity: "employee",
    onCreated: (result) => {
      if (result.entity === "employee") {
        setEmployeeId(result.item.id);
      }
    },
  };

  const handleGenerateReport = async () => {
    if (!employeeId) {
      toast.info(ReportKey.messages.selectEmployee);
      return;
    }

    setIsLoadingReport(true);

    try {
      const [paymentResult, advanceResult, periods] = await Promise.all([
        paymentService.findAll({
          all: true,
          where: {
            employeeId,
            paidAt: { not: null, ...dateFilter },
          },
          orderBy: { paidAt: "asc" },
        }),
        employeeAdvanceService.findAll({
          all: true,
          where: {
            employeeId,
            ...(dateFilter ? { createdAt: dateFilter } : {}),
          },
          include: { reason: { select: { name: true } } },
          orderBy: { createdAt: "asc" },
        }),
        employeeVacationService.getPeriods({ id: employeeId }),
      ]);

      const from = startDate ? parseReportDate(startDate) : undefined;
      const through = endDate ? parseReportDate(endDate) : undefined;
      const filteredPeriods = periods.filter((period) => {
        const begin = parseReportDate(period.begin);
        const end = parseReportDate(period.end);

        return (
          (!from || end >= from) &&
          (!through || begin <= through)
        );
      });

      setPayments(paymentResult.payment);
      setAdvances(advanceResult.employeeAdvanced);
      setVacationPeriods(filteredPeriods);
      setReportEmployeeName(employeeName);
      setReportGenerated(true);
    } catch (error) {
      console.error("Erro ao gerar relatório do funcionário:", error);
      toast.error(ReportKey.messages.generateError);
    } finally {
      setIsLoadingReport(false);
    }
  };

  const paymentRows: ReportRow[] = payments.map((payment) => ({
    employee: reportEmployeeName,
    date: formatReportDate(payment.paidAt),
    description: payment.name,
    category: payment.financialCategory.name,
    amount: Number(payment.amount),
  }));

  const advanceRows: ReportRow[] = advances.map((advance) => ({
    employee: reportEmployeeName,
    date: formatReportDate(advance.createdAt),
    category: advance.reasonName,
    amount: Number(advance.amount),
  }));

  const vacationRows: ReportRow[] = vacationPeriods.map((period) => {
    const begin = parseReportDate(period.begin);
    const end = parseReportDate(period.end);
    const visibleStart =
      startDate && begin < parseReportDate(startDate)
        ? parseReportDate(startDate)
        : begin;
    const visibleEnd =
      endDate && end > parseReportDate(endDate)
        ? parseReportDate(endDate)
        : end;

    return {
      employee: reportEmployeeName,
      startDate: formatReportDate(period.begin),
      endDate: formatReportDate(period.end),
      days: countReportDays(visibleStart, visibleEnd),
    };
  });

  const activeRows =
    activeTab === "payments"
      ? paymentRows
      : activeTab === "advances"
        ? advanceRows
        : vacationRows;
  const activeColumns =
    activeTab === "payments"
      ? paymentColumns
      : activeTab === "advances"
        ? advanceColumns
        : vacationColumns;
  const activeTitle =
    activeTab === "payments"
      ? `${ReportKey.tabs.payments} - ${reportEmployeeName}`
      : activeTab === "advances"
        ? `${ReportKey.tabs.advances} - ${reportEmployeeName}`
        : `${ReportKey.tabs.vacations} - ${reportEmployeeName}`;
  const totalAmount =
    activeTab === "payments"
      ? payments.reduce((total, payment) => total + Number(payment.amount), 0)
      : advances.reduce((total, advance) => total + Number(advance.amount), 0);

  const summary =
    activeTab === "vacations"
      ? [
          {
            label: ReportKey.summaries.vacationDays,
            value: String(
              vacationRows.reduce((total, period) => total + Number(period.days), 0),
            ),
          },
          {
            label: ReportKey.summaries.records,
            value: String(vacationRows.length),
          },
        ]
      : [
          {
            label:
              activeTab === "payments"
                ? ReportKey.summaries.total
                : ReportKey.summaries.requestedAdvances,
            value: formatReportCurrency(totalAmount),
          },
          {
            label: ReportKey.summaries.records,
            value: String(activeRows.length),
          },
        ];

  const tabs: { id: EmployeeReportTab; label: string }[] = [
    { id: "payments", label: ReportKey.tabs.payments },
    { id: "advances", label: ReportKey.tabs.advances },
    { id: "vacations", label: ReportKey.tabs.vacations },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">
        {ReportKey.title} - {i18n["Pt-Br"].Screen.UI.Sidebar.employee}
      </h1>

      <ReportFilterForm
        startDate={startDate}
        endDate={endDate}
        isLoading={isLoadingReport || isLoadingEmployees}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSubmit={handleGenerateReport}
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {ReportKey.filters.employee}
          <ComboBox<EmployeeDto>
            valueKey="id"
            labelKey="name"
            options={employees}
            selected={employees.find(
              (employee) => employee.id === employeeId,
            )}
            onSelectOption={(employee) => setEmployeeId(employee?.id ?? "")}
            quickCreateTarget={employeeQuickCreateTarget}
            disabled={isLoadingEmployees}
            placeholder={
              isLoadingEmployees
                ? i18n["Pt-Br"].Screen.UI.Loading
                : ReportKey.filters.selectEmployee
            }
            className="h-10 rounded-md border border-gray-300 bg-white px-3 font-normal"
          />
        </label>
      </ReportFilterForm>

      {reportGenerated && (
        <>
          <div className="report-no-print flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-4 py-2 font-medium ${
                  activeTab === tab.id
                    ? "bg-blue-700 text-white"
                    : "bg-white text-gray-700 shadow"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "payments" && (
            <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              {ReportKey.messages.employeePaymentChannelNote}
            </p>
          )}

          <ReportResults
            title={activeTitle}
            columns={activeColumns}
            rows={activeRows}
            summary={summary}
          />
        </>
      )}
    </div>
  );
}
