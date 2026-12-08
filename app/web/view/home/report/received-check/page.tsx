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
import {
  ReceivedCheckStatus,
} from "@/app/web/constants/enum";
import { i18n } from "@/app/web/constants/i18n";
import { GetBankDto } from "@/app/web/dto/bank.dto";
import { GetCustomerDto } from "@/app/web/dto/customer.dto";
import { ReceivedCheckDTO } from "@/app/web/dto/receive-check.dto";
import { bankService } from "@/app/web/services/bankService/bankService";
import { customerService } from "@/app/web/services/customerService/customerService";
import { receiveCheckService } from "@/app/web/services/receiveCheckService/receiveCheckService";
import type { QuickCreateTarget } from "@/app/web/context/quick-create-context";
import { useRefreshOnDataChange } from "@/app/web/utils/data-changes";
import {
  createReportDateFilter,
  formatReportCurrency,
  formatReportDate,
  getDefaultReportDateRange,
} from "@/app/web/utils/reports/reporting";

const ReportKey = i18n["Pt-Br"].Screen.Reports;
const initialDateRange = getDefaultReportDateRange();

const columns: ReportColumn[] = [
  { key: "date", label: ReportKey.columns.date },
  { key: "customer", label: ReportKey.columns.customer },
  { key: "bank", label: ReportKey.columns.bank },
  { key: "agency", label: ReportKey.columns.agency },
  { key: "checkNumber", label: ReportKey.columns.checkNumber },
  { key: "goodFor", label: ReportKey.columns.dueDate },
  { key: "status", label: ReportKey.columns.status },
  {
    key: "amount",
    label: ReportKey.columns.amount,
    format: (value) => formatReportCurrency(Number(value)),
  },
];

function getStatusLabel(status: ReceivedCheckStatus): string {
  switch (status) {
    case ReceivedCheckStatus.RECEIVED:
      return ReportKey.columns.bankStatusReceived;
    case ReceivedCheckStatus.FINALIZED:
      return ReportKey.columns.bankStatusFinalized;
    case ReceivedCheckStatus.CANCELLED:
      return ReportKey.columns.bankStatusCancelled;
  }
}

export default function ReceivedCheckReportPage() {
  const [banks, setBanks] = useState<GetBankDto[]>([]);
  const [customers, setCustomers] = useState<GetCustomerDto[]>([]);
  const [checks, setChecks] = useState<ReceivedCheckDTO[]>([]);
  const [bankId, setBankId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [status, setStatus] = useState<ReceivedCheckStatus | "">("");
  const [startDate, setStartDate] = useState(initialDateRange.startDate);
  const [endDate, setEndDate] = useState(initialDateRange.endDate);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);

  const dateFilter = useMemo(
    () => createReportDateFilter(startDate, endDate),
    [startDate, endDate],
  );

  const loadOptions = useCallback(async () => {
    setIsLoadingOptions(true);

    try {
      const [bankResult, customerResult] = await Promise.all([
        bankService.findAll({
          all: true,
          take: 1000,
          orderBy: { name: "asc" },
        }),
        customerService.findAll({
          all: true,
          take: 1000,
          orderBy: { name: "asc" },
        }),
      ]);

      setBanks(bankResult.banks);
      setCustomers(customerResult.customers);
    } catch (error) {
      console.error("Erro ao carregar filtros do relatório de cheques:", error);
      toast.error(ReportKey.messages.loadBanksError);
      toast.error(ReportKey.messages.loadCustomersError);
    } finally {
      setIsLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    void loadOptions();
  }, [loadOptions]);

  useRefreshOnDataChange("bank", loadOptions, "quick-create");
  useRefreshOnDataChange("customer", loadOptions, "quick-create");

  const bankQuickCreateTarget: QuickCreateTarget = {
    entity: "bank",
    onCreated: (result) => {
      if (result.entity === "bank") setBankId(result.item.id);
    },
  };

  const customerQuickCreateTarget: QuickCreateTarget = {
    entity: "customer",
    onCreated: (result) => {
      if (result.entity === "customer") setCustomerId(result.item.id);
    },
  };

  const handleGenerateReport = async () => {
    setIsLoadingReport(true);

    try {
      const result = await receiveCheckService.findAll({
        all: true,
        where: {
          ...(dateFilter ? { createdAt: dateFilter } : {}),
          ...(bankId ? { bankId } : {}),
          ...(customerId ? { customerId } : {}),
          ...(status ? { status } : {}),
        },
        orderBy: { createdAt: "desc" },
      });

      setChecks(result.receivedChecks);
      setReportGenerated(true);
    } catch (error) {
      console.error("Erro ao gerar relatório de cheques:", error);
      toast.error(ReportKey.messages.generateError);
    } finally {
      setIsLoadingReport(false);
    }
  };

  const rows: ReportRow[] = checks.map((check) => ({
    date: formatReportDate(check.createdAt),
    customer: check.customer.name,
    bank: check.bank.name,
    agency: check.agency ?? "",
    checkNumber: check.checkNumber,
    goodFor: formatReportDate(check.goodForAt),
    status: getStatusLabel(check.status),
    amount: Number(check.amount),
  }));
  const totalAmount = checks.reduce(
    (total, check) =>
      check.status === ReceivedCheckStatus.CANCELLED
        ? total
        : total + Number(check.amount),
    0,
  );
  const summary = [
    { label: ReportKey.summaries.total, value: formatReportCurrency(totalAmount) },
    { label: ReportKey.summaries.records, value: String(checks.length) },
    {
      label: ReportKey.columns.bankStatusReceived,
      value: String(
        checks.filter((check) => check.status === ReceivedCheckStatus.RECEIVED)
          .length,
      ),
    },
    {
      label: ReportKey.columns.bankStatusFinalized,
      value: String(
        checks.filter((check) => check.status === ReceivedCheckStatus.FINALIZED)
          .length,
      ),
    },
    {
      label: ReportKey.columns.bankStatusCancelled,
      value: String(
        checks.filter((check) => check.status === ReceivedCheckStatus.CANCELLED)
          .length,
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">
        {ReportKey.title} - {ReportKey.receivedChecksTitle}
      </h1>

      <ReportFilterForm
        startDate={startDate}
        endDate={endDate}
        isLoading={isLoadingReport || isLoadingOptions}
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSubmit={handleGenerateReport}
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {ReportKey.filters.bank}
          <ComboBox<GetBankDto>
            valueKey="id"
            labelKey="name"
            options={banks}
            selected={banks.find((bank) => bank.id === bankId)}
            onSelectOption={(bank) => setBankId(bank?.id ?? "")}
            quickCreateTarget={bankQuickCreateTarget}
            disabled={isLoadingOptions}
            placeholder={ReportKey.filters.selectBank}
            className="h-10 rounded-md border border-gray-300 bg-white px-3 font-normal"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {ReportKey.filters.customer}
          <ComboBox<GetCustomerDto>
            valueKey="id"
            labelKey="name"
            options={customers}
            selected={customers.find((customer) => customer.id === customerId)}
            onSelectOption={(customer) => setCustomerId(customer?.id ?? "")}
            quickCreateTarget={customerQuickCreateTarget}
            disabled={isLoadingOptions}
            placeholder={ReportKey.filters.selectCustomer}
            className="h-10 rounded-md border border-gray-300 bg-white px-3 font-normal"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {ReportKey.filters.status}
          <select
            value={status}
            onChange={(event) => {
              const selected = Object.values(ReceivedCheckStatus).find(
                (value) => value === event.target.value,
              );
              setStatus(selected ?? "");
            }}
            className="h-10 rounded-md border border-gray-300 bg-white px-3 font-normal"
          >
            <option value="">{ReportKey.filters.selectStatus}</option>
            <option value={ReceivedCheckStatus.RECEIVED}>
              {ReportKey.columns.bankStatusReceived}
            </option>
            <option value={ReceivedCheckStatus.FINALIZED}>
              {ReportKey.columns.bankStatusFinalized}
            </option>
            <option value={ReceivedCheckStatus.CANCELLED}>
              {ReportKey.columns.bankStatusCancelled}
            </option>
          </select>
        </label>
      </ReportFilterForm>

      {reportGenerated && (
        <ReportResults
          title={ReportKey.receivedChecksTitle}
          columns={columns}
          rows={rows}
          summary={summary}
        />
      )}
    </div>
  );
}
