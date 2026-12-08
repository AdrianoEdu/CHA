"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FiArrowDownRight,
  FiArrowUpRight,
  FiCreditCard,
  FiFileText,
  FiUsers,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { FinancialFlowType, ReceivedCheckStatus } from "@/app/web/constants/enum";
import { i18n } from "@/app/web/constants/i18n";
import type { GetAllEmployeeAdvanceDto } from "@/app/web/dto/employee-advance.dto";
import type { EmployeeDto } from "@/app/web/dto/employee.dto";
import type { GetFinancialEntryDto } from "@/app/web/dto/general.dto";
import type { GetPaymentDto } from "@/app/web/dto/payment";
import type { ReceivedCheckDTO } from "@/app/web/dto/receive-check.dto";
import { bankStatementService } from "@/app/web/services/bankStatementService/bankStatementService";
import { cashBookService } from "@/app/web/services/cashBookService/cashBookService";
import { employeeAdvanceService } from "@/app/web/services/employeeAdvanceService/employeeAdvanceService";
import { employeeService } from "@/app/web/services/employeeService/employeeService";
import { paymentService } from "@/app/web/services/paymentService/paymentService";
import { receiveCheckService } from "@/app/web/services/receiveCheckService/receiveCheckService";
import {
  createReportDateFilter,
  formatReportCurrency,
  parseReportDate,
} from "@/app/web/utils/reports/reporting";

const DashboardKey = i18n["Pt-Br"].Screen.Dashboard;

type DateRange = {
  startDate: string;
  endDate: string;
};

type DashboardData = {
  bankMovements: GetFinancialEntryDto[];
  cashBookMovements: GetFinancialEntryDto[];
  payments: GetPaymentDto[];
  advances: GetAllEmployeeAdvanceDto[];
  checks: ReceivedCheckDTO[];
  employees: EmployeeDto[];
};

type EmployeeTotals = {
  id: string;
  name: string;
  payments: number;
  advances: number;
};

function toInputDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getRecentDateRange(days: number): DateRange {
  const end = new Date();
  end.setHours(0, 0, 0, 0);

  const start = new Date(end);
  start.setDate(start.getDate() - days + 1);

  return {
    startDate: toInputDate(start),
    endDate: toInputDate(end),
  };
}

function sumByFlow(
  movements: GetFinancialEntryDto[],
  flow: FinancialFlowType,
): number {
  return movements.reduce(
    (total, movement) =>
      movement.financialCategory.financialFlowType === flow
        ? total + Number(movement.value)
        : total,
    0,
  );
}

function MetricBar({
  label,
  value,
  maxValue,
  color,
}: {
  label: string;
  value: number;
  maxValue: number;
  color: string;
}) {
  const width = maxValue > 0 ? Math.min((value / maxValue) * 100, 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-gray-700">{label}</span>
        <span className="shrink-0 font-semibold text-gray-900">
          {formatReportCurrency(value)}
        </span>
      </div>
      <div
        aria-label={`${label}: ${formatReportCurrency(value)}`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(width)}
        className="h-2.5 overflow-hidden rounded-full bg-gray-100"
        role="progressbar"
      >
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function CheckStatusBar({
  label,
  count,
  amount,
  maxCount,
  color,
}: {
  label: string;
  count: number;
  amount: number;
  maxCount: number;
  color: string;
}) {
  const width = maxCount > 0 ? Math.min((count / maxCount) * 100, 100) : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-gray-700">{label}</span>
        <span className="shrink-0 text-right">
          <strong className="text-gray-900">{count}</strong>
          <span className="ml-2 text-gray-500">
            {formatReportCurrency(amount)}
          </span>
        </span>
      </div>
      <div
        aria-label={`${label}: ${count}`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(width)}
        className="h-2.5 overflow-hidden rounded-full bg-gray-100"
        role="progressbar"
      >
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  description,
  Icon,
  tone,
}: {
  label: string;
  value: string;
  description: string;
  Icon: typeof FiUsers;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-2 break-words text-xl font-bold text-gray-900">
            {value}
          </p>
        </div>
        <span className={`rounded-lg p-2.5 ${tone}`}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
      <p className="mt-3 text-xs text-gray-500">{description}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedRange, setAppliedRange] = useState<DateRange | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const appliedRangeRef = useRef<DateRange | null>(null);

  const loadDashboard = useCallback(async (range: DateRange): Promise<void> => {
    const dateFilter = createReportDateFilter(range.startDate, range.endDate);
    setIsLoading(true);
    setError(false);
    setAppliedRange(range);
    appliedRangeRef.current = range;

    try {
      const [
        bankResult,
        cashBookResult,
        paymentResult,
        advanceResult,
        checkResult,
        employeeResult,
      ] = await Promise.all([
        bankStatementService.findAll({
          all: true,
          where: dateFilter ? { createdAt: dateFilter } : undefined,
          orderBy: { createdAt: "asc" },
        }),
        cashBookService.findAll({
          all: true,
          where: dateFilter ? { createdAt: dateFilter } : undefined,
          orderBy: { createdAt: "asc" },
        }),
        paymentService.findAll({
          all: true,
          where: { paidAt: { not: null, ...(dateFilter ?? {}) } },
          orderBy: { paidAt: "asc" },
        }),
        employeeAdvanceService.findAll({
          all: true,
          where: dateFilter ? { createdAt: dateFilter } : undefined,
          orderBy: { createdAt: "asc" },
        }),
        receiveCheckService.findAll({
          all: true,
          where: dateFilter ? { createdAt: dateFilter } : undefined,
          orderBy: { createdAt: "asc" },
        }),
        employeeService.findAll({
          all: true,
          take: 1000,
          orderBy: { name: "asc" },
        }),
      ]);

      setData({
        bankMovements: bankResult.bankStatement,
        cashBookMovements: cashBookResult.cashBook,
        payments: paymentResult.payment,
        advances: advanceResult.employeeAdvanced,
        checks: checkResult.receivedChecks,
        employees: employeeResult.employee,
      });
    } catch (loadError) {
      console.error("Erro ao carregar indicadores do painel:", loadError);
      setData(null);
      setError(true);
      toast.error(DashboardKey.messages.loadError);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialRange = getRecentDateRange(30);
    setStartDate(initialRange.startDate);
    setEndDate(initialRange.endDate);
    void loadDashboard(initialRange);
  }, [loadDashboard]);

  const handleApplyFilters = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (!startDate || !endDate) return;
    if (startDate > endDate) {
      toast.info(DashboardKey.messages.invalidDateRange);
      return;
    }

    void loadDashboard({ startDate, endDate });
  };

  const handlePreset = (days: number): void => {
    const range = getRecentDateRange(days);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    void loadDashboard(range);
  };

  const handleRetry = (): void => {
    const range = appliedRangeRef.current;
    if (range) void loadDashboard(range);
  };

  const totals = useMemo(() => {
    const bankMovements = data?.bankMovements ?? [];
    const cashBookMovements = data?.cashBookMovements ?? [];
    const payments = data?.payments ?? [];
    const advances = data?.advances ?? [];
    const checks = data?.checks ?? [];

    return {
      bankInflows: sumByFlow(bankMovements, FinancialFlowType.IN),
      bankOutflows: sumByFlow(bankMovements, FinancialFlowType.OUT),
      cashBookInflows: sumByFlow(cashBookMovements, FinancialFlowType.IN),
      cashBookOutflows: sumByFlow(cashBookMovements, FinancialFlowType.OUT),
      payments: payments.reduce((total, payment) => total + Number(payment.amount), 0),
      advances: advances.reduce((total, advance) => total + Number(advance.amount), 0),
      receivedChecks: checks
        .filter((check) => check.status === ReceivedCheckStatus.RECEIVED)
        .reduce((total, check) => total + Number(check.amount), 0),
      bankMovementCount: bankMovements.length,
      cashBookMovementCount: cashBookMovements.length,
      paymentCount: payments.length,
      advanceCount: advances.length,
      receivedCheckCount: checks.filter(
        (check) => check.status === ReceivedCheckStatus.RECEIVED,
      ).length,
    };
  }, [data]);

  const employeeTotals = useMemo(() => {
    if (!data) return [];

    const names = new Map(
      data.employees
        .filter((employee) => employee.id)
        .map((employee) => [employee.id as string, employee.name]),
    );
    const totalsByEmployee = new Map<string, EmployeeTotals>();

    const getEmployee = (id: string, name?: string): EmployeeTotals => {
      const existing = totalsByEmployee.get(id);
      if (existing) return existing;

      const created: EmployeeTotals = {
        id,
        name: name ?? names.get(id) ?? "Funcionário",
        payments: 0,
        advances: 0,
      };
      totalsByEmployee.set(id, created);
      return created;
    };

    data.payments.forEach((payment) => {
      const employeeId = payment.employee?.id;
      if (!employeeId) return;

      getEmployee(employeeId, payment.employee?.name).payments += Number(
        payment.amount,
      );
    });

    data.advances.forEach((advance) => {
      getEmployee(advance.employeeId).advances += Number(advance.amount);
    });

    return [...totalsByEmployee.values()]
      .sort(
        (left, right) =>
          Math.max(right.payments, right.advances) -
          Math.max(left.payments, left.advances),
      )
      .slice(0, 8);
  }, [data]);

  const movementBars = [
    {
      label: DashboardKey.indicators.bankInflows,
      value: totals.bankInflows,
      color: "bg-emerald-500",
    },
    {
      label: DashboardKey.indicators.bankOutflows,
      value: totals.bankOutflows,
      color: "bg-rose-500",
    },
    {
      label: DashboardKey.indicators.cashBookInflows,
      value: totals.cashBookInflows,
      color: "bg-sky-500",
    },
    {
      label: DashboardKey.indicators.cashBookOutflows,
      value: totals.cashBookOutflows,
      color: "bg-amber-500",
    },
    {
      label: DashboardKey.indicators.payments,
      value: totals.payments,
      color: "bg-indigo-500",
    },
    {
      label: DashboardKey.indicators.advances,
      value: totals.advances,
      color: "bg-violet-500",
    },
  ];
  const movementMax = Math.max(...movementBars.map(({ value }) => value), 0);

  const employeeMax = Math.max(
    0,
    ...employeeTotals.flatMap(({ payments, advances }) => [payments, advances]),
  );

  const checkStatuses = [
    {
      status: ReceivedCheckStatus.RECEIVED,
      label: DashboardKey.charts.received,
      color: "bg-emerald-500",
    },
    {
      status: ReceivedCheckStatus.FINALIZED,
      label: DashboardKey.charts.finalized,
      color: "bg-sky-500",
    },
    {
      status: ReceivedCheckStatus.CANCELLED,
      label: DashboardKey.charts.cancelled,
      color: "bg-gray-400",
    },
  ].map(({ status, label, color }) => {
    const checks = data?.checks.filter((check) => check.status === status) ?? [];
    return {
      label,
      color,
      count: checks.length,
      amount: checks.reduce((total, check) => total + Number(check.amount), 0),
    };
  });
  const maxCheckCount = Math.max(
    0,
    ...checkStatuses.map(({ count }) => count),
  );

  const dateDescription = appliedRange
    ? `${parseReportDate(appliedRange.startDate).toLocaleDateString("pt-BR")} – ${parseReportDate(appliedRange.endDate).toLocaleDateString("pt-BR")}`
    : "";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          {DashboardKey.title}
        </h1>
        <p className="mt-1 text-sm text-gray-600">{DashboardKey.description}</p>
      </header>

      <form
        className="grid grid-cols-1 items-end gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={handleApplyFilters}
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {DashboardKey.filters.startDate}
          <input
            required
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="h-10 rounded-md border border-gray-300 px-3 font-normal"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {DashboardKey.filters.endDate}
          <input
            required
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="h-10 rounded-md border border-gray-300 px-3 font-normal"
          />
        </label>
        <div className="flex flex-wrap gap-2 lg:col-span-2">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              type="button"
              disabled={isLoading}
              onClick={() => handlePreset(days)}
              className="h-10 rounded-md border border-gray-300 px-3 text-sm font-medium text-gray-700 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {days === 7
                ? DashboardKey.filters.last7Days
                : days === 30
                  ? DashboardKey.filters.last30Days
                  : DashboardKey.filters.last90Days}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="h-10 rounded-md bg-blue-700 px-4 font-medium text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {isLoading ? i18n["Pt-Br"].Screen.UI.Loading : DashboardKey.filters.apply}
        </button>
      </form>

      {dateDescription && (
        <p className="text-sm text-gray-500">
          {DashboardKey.filters.title}: {dateDescription}
        </p>
      )}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{DashboardKey.messages.loadError}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100"
          >
            {DashboardKey.messages.retry}
          </button>
        </div>
      )}

      {data && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label={DashboardKey.indicators.bankInflows}
              value={formatReportCurrency(totals.bankInflows)}
              description={`${totals.bankMovementCount} ${DashboardKey.indicators.records.toLowerCase()}`}
              Icon={FiArrowUpRight}
              tone="bg-emerald-50 text-emerald-700"
            />
            <MetricCard
              label={DashboardKey.indicators.bankOutflows}
              value={formatReportCurrency(totals.bankOutflows)}
              description={`${totals.bankMovementCount} ${DashboardKey.indicators.records.toLowerCase()}`}
              Icon={FiArrowDownRight}
              tone="bg-rose-50 text-rose-700"
            />
            <MetricCard
              label={DashboardKey.indicators.cashBookInflows}
              value={formatReportCurrency(totals.cashBookInflows)}
              description={`${totals.cashBookMovementCount} ${DashboardKey.indicators.records.toLowerCase()}`}
              Icon={FiArrowUpRight}
              tone="bg-sky-50 text-sky-700"
            />
            <MetricCard
              label={DashboardKey.indicators.cashBookOutflows}
              value={formatReportCurrency(totals.cashBookOutflows)}
              description={`${totals.cashBookMovementCount} ${DashboardKey.indicators.records.toLowerCase()}`}
              Icon={FiArrowDownRight}
              tone="bg-amber-50 text-amber-700"
            />
            <MetricCard
              label={DashboardKey.indicators.payments}
              value={formatReportCurrency(totals.payments)}
              description={`${totals.paymentCount} ${DashboardKey.indicators.records.toLowerCase()}`}
              Icon={FiCreditCard}
              tone="bg-indigo-50 text-indigo-700"
            />
            <MetricCard
              label={DashboardKey.indicators.advances}
              value={formatReportCurrency(totals.advances)}
              description={`${totals.advanceCount} ${DashboardKey.indicators.records.toLowerCase()}`}
              Icon={FiUsers}
              tone="bg-violet-50 text-violet-700"
            />
            <MetricCard
              label={DashboardKey.indicators.receivedChecks}
              value={formatReportCurrency(totals.receivedChecks)}
              description={`${totals.receivedCheckCount} ${DashboardKey.indicators.records.toLowerCase()}`}
              Icon={FiFileText}
              tone="bg-cyan-50 text-cyan-700"
            />
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-gray-900">
                {DashboardKey.charts.movements}
              </h2>
              {movementMax === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  {DashboardKey.charts.empty}
                </p>
              ) : (
                <div className="space-y-5">
                  {movementBars.map((bar) => (
                    <MetricBar
                      key={bar.label}
                      label={bar.label}
                      value={bar.value}
                      maxValue={movementMax}
                      color={bar.color}
                    />
                  ))}
                </div>
              )}
            </article>

            <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-gray-900">
                  {DashboardKey.charts.employeePayments}
                </h2>
                <div className="flex gap-4 text-xs text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-indigo-500" />
                    {DashboardKey.charts.paymentsLegend}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-violet-500" />
                    {DashboardKey.charts.advancesLegend}
                  </span>
                </div>
              </div>
              {employeeTotals.length === 0 || employeeMax === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  {DashboardKey.charts.noEmployeeData}
                </p>
              ) : (
                <div className="space-y-4">
                  {employeeTotals.map((employee) => (
                    <div key={employee.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="truncate text-gray-700">
                          {employee.name}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div
                          aria-label={`${employee.name} - ${DashboardKey.charts.paymentsLegend}: ${formatReportCurrency(employee.payments)}`}
                          aria-valuemax={100}
                          aria-valuemin={0}
                          aria-valuenow={
                            employeeMax
                              ? Math.round((employee.payments / employeeMax) * 100)
                              : 0
                          }
                          className="h-2 overflow-hidden rounded-full bg-gray-100"
                          role="progressbar"
                        >
                          <div
                            className="h-full rounded-full bg-indigo-500"
                            style={{
                              width: `${employeeMax ? (employee.payments / employeeMax) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <div
                          aria-label={`${employee.name} - ${DashboardKey.charts.advancesLegend}: ${formatReportCurrency(employee.advances)}`}
                          aria-valuemax={100}
                          aria-valuemin={0}
                          aria-valuenow={
                            employeeMax
                              ? Math.round((employee.advances / employeeMax) * 100)
                              : 0
                          }
                          className="h-2 overflow-hidden rounded-full bg-gray-100"
                          role="progressbar"
                        >
                          <div
                            className="h-full rounded-full bg-violet-500"
                            style={{
                              width: `${employeeMax ? (employee.advances / employeeMax) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-2">
              <h2 className="mb-5 text-lg font-semibold text-gray-900">
                {DashboardKey.charts.checks}
              </h2>
              {maxCheckCount === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  {DashboardKey.charts.noCheckData}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {checkStatuses.map((status) => (
                    <CheckStatusBar
                      key={status.label}
                      label={status.label}
                      count={status.count}
                      amount={status.amount}
                      maxCount={maxCheckCount}
                      color={status.color}
                    />
                  ))}
                </div>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  );
}
