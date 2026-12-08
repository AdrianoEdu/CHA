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
import { AccountType, FinancialFlowType } from "@/app/web/constants/enum";
import { i18n } from "@/app/web/constants/i18n";
import { GetAccountDto } from "@/app/web/dto/account.dto";
import { GetFinancialCategoryDto } from "@/app/web/dto/financial.dto";
import { GetFinancialEntryDto } from "@/app/web/dto/general.dto";
import { accountService } from "@/app/web/services/accountService/acountService";
import { bankStatementService } from "@/app/web/services/bankStatementService/bankStatementService";
import { cashBookService } from "@/app/web/services/cashBookService/cashBookService";
import { financialCategoryService } from "@/app/web/services/financialCategoryService/financialCategoryService";
import type { QuickCreateTarget } from "@/app/web/context/quick-create-context";
import { useRefreshOnDataChange } from "@/app/web/utils/data-changes";
import {
  createReportDateFilter,
  formatReportCurrency,
  formatReportDate,
  getDefaultReportDateRange,
} from "@/app/web/utils/reports/reporting";

export type LedgerReportMode = "bank" | "cash-book";

type LedgerReportProps = {
  mode: LedgerReportMode;
};

const ReportKey = i18n["Pt-Br"].Screen.Reports;
const initialDateRange = getDefaultReportDateRange();

const columns: ReportColumn[] = [
  { key: "date", label: ReportKey.columns.date },
  { key: "account", label: ReportKey.columns.account },
  { key: "category", label: ReportKey.columns.category },
  { key: "flow", label: ReportKey.columns.flow },
  { key: "description", label: ReportKey.columns.description },
  { key: "customer", label: ReportKey.columns.customer },
  {
    key: "amount",
    label: ReportKey.columns.amount,
    format: (value) => formatReportCurrency(Number(value)),
  },
];

function getAccountLabel(account: GetAccountDto, mode: LedgerReportMode): string {
  if (account.bank?.name) {
    return account.accountNumber
      ? `${account.bank.name} - ${account.accountNumber}`
      : account.bank.name;
  }

  return account.accountNumber || (mode === "cash-book" ? "Livro caixa" : "");
}

export default function LedgerReport({ mode }: Readonly<LedgerReportProps>) {
  const accountType =
    mode === "bank" ? AccountType.BANK : AccountType.CASHBOOK;
  const title =
    mode === "bank" ? ReportKey.bankTitle : ReportKey.cashBookTitle;

  const [accounts, setAccounts] = useState<GetAccountDto[]>([]);
  const [categories, setCategories] = useState<GetFinancialCategoryDto[]>([]);
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [startDate, setStartDate] = useState(initialDateRange.startDate);
  const [endDate, setEndDate] = useState(initialDateRange.endDate);
  const [entries, setEntries] = useState<GetFinancialEntryDto[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [accountsLoadFailed, setAccountsLoadFailed] = useState(false);
  const [categoriesLoadFailed, setCategoriesLoadFailed] = useState(false);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);

  const dateFilter = useMemo(
    () => createReportDateFilter(startDate, endDate),
    [startDate, endDate],
  );

  const loadAccounts = useCallback(async () => {
    setIsLoadingAccounts(true);
    setAccountsLoadFailed(false);

    try {
      const result = await accountService.findAll({
        all: true,
        take: 1000,
        where: { accountType },
        include: { bank: true },
        orderBy: { createdAt: "desc" },
      });

      setAccounts(result.account);
    } catch (error) {
      console.error("Erro ao carregar contas do relatório financeiro:", error);
      setAccountsLoadFailed(true);
      toast.error(ReportKey.messages.loadAccountsError);
    } finally {
      setIsLoadingAccounts(false);
    }
  }, [accountType]);

  const loadCategories = useCallback(async () => {
    setIsLoadingCategories(true);
    setCategoriesLoadFailed(false);

    try {
      const result = await financialCategoryService.findAll({
        all: true,
        take: 1000,
        where: { accountType },
        orderBy: { name: "asc" },
      });

      setCategories(result.financialCategories);
    } catch (error) {
      console.error(
        "Erro ao carregar categorias do relatório financeiro:",
        error,
      );
      setCategoriesLoadFailed(true);
      toast.error(ReportKey.messages.loadCategoriesError);
    } finally {
      setIsLoadingCategories(false);
    }
  }, [accountType]);

  useEffect(() => {
    void loadAccounts();
    void loadCategories();
  }, [loadAccounts, loadCategories]);

  useRefreshOnDataChange("account", loadAccounts, "quick-create");
  useRefreshOnDataChange(
    "financial-category",
    loadCategories,
    "quick-create",
  );

  const accountOptions = useMemo(
    () =>
      accounts.map((account) => ({
        id: account.id,
        label: getAccountLabel(account, mode),
      })),
    [accounts, mode],
  );

  const accountQuickCreateTarget: QuickCreateTarget = {
    entity: "bank-account",
    onCreated: (result) => {
      if (
        result.entity === "bank-account" &&
        result.item.accountType === accountType
      ) {
        setAccountId(result.item.id);
      }
    },
  };

  const categoryQuickCreateTarget: QuickCreateTarget = {
    entity: "financial-category",
    onCreated: (result) => {
      if (
        result.entity === "financial-category" &&
        result.item.accountType === accountType
      ) {
        setCategoryId(result.item.id);
      }
    },
  };

  const handleGenerateReport = async () => {
    setIsLoadingReport(true);

    const where = {
      ...(dateFilter ? { createdAt: dateFilter } : {}),
      ...(accountId ? { accountId } : {}),
      ...(categoryId ? { financialCategoryId: categoryId } : {}),
    };

    try {
      if (mode === "bank") {
        const result = await bankStatementService.findAll({
          all: true,
          where,
          orderBy: { createdAt: "asc" },
        });
        setEntries(result.bankStatement);
      } else {
        const result = await cashBookService.findAll({
          all: true,
          where,
          orderBy: { createdAt: "asc" },
        });
        setEntries(result.cashBook);
      }

      setReportGenerated(true);
    } catch (error) {
      console.error("Erro ao gerar relatório financeiro:", error);
      toast.error(ReportKey.messages.generateError);
    } finally {
      setIsLoadingReport(false);
    }
  };

  const rows: ReportRow[] = entries.map((entry) => ({
    date: formatReportDate(entry.createdAt),
    account: getAccountLabel(entry.account, mode),
    category: entry.financialCategory.name,
    flow:
      entry.financialCategory.financialFlowType === FinancialFlowType.IN
        ? ReportKey.values.entry
        : ReportKey.values.outflow,
    description: `${entry.title} - ${entry.description}`.trim(),
    customer: entry.customer?.name ?? "",
    amount: Number(entry.value),
  }));

  const inflow = entries.reduce(
    (total, entry) =>
      total +
      (entry.financialCategory.financialFlowType === FinancialFlowType.IN
        ? Number(entry.value)
        : 0),
    0,
  );
  const outflow = entries.reduce(
    (total, entry) =>
      total +
      (entry.financialCategory.financialFlowType === FinancialFlowType.OUT
        ? Number(entry.value)
        : 0),
    0,
  );
  const summary = [
    { label: ReportKey.summaries.inflow, value: formatReportCurrency(inflow) },
    { label: ReportKey.summaries.outflow, value: formatReportCurrency(outflow) },
    {
      label: ReportKey.summaries.net,
      value: formatReportCurrency(inflow - outflow),
    },
    { label: ReportKey.summaries.records, value: String(entries.length) },
  ];

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-gray-900">
        {ReportKey.title} - {title}
      </h1>

      <ReportFilterForm
        startDate={startDate}
        endDate={endDate}
        isLoading={
          isLoadingReport || isLoadingAccounts || isLoadingCategories
        }
        onStartDateChange={setStartDate}
        onEndDateChange={setEndDate}
        onSubmit={handleGenerateReport}
      >
        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {ReportKey.filters.account}
          <ComboBox
            valueKey="id"
            labelKey="label"
            options={accountOptions}
            selected={accountOptions.find(
              (account) => account.id === accountId,
            )}
            onSelectOption={(account) => setAccountId(account?.id ?? "")}
            quickCreateTarget={accountQuickCreateTarget}
            disabled={isLoadingAccounts}
            placeholder={
              isLoadingAccounts
                ? i18n["Pt-Br"].Screen.UI.Loading
                : accountsLoadFailed
                  ? ReportKey.messages.loadAccountsError
                  : accounts.length
                    ? ReportKey.filters.selectAccount
                    : ReportKey.filters.noAccounts
            }
            className="h-10 rounded-md border border-gray-300 bg-white px-3 font-normal"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-gray-700">
          {ReportKey.filters.category}
          <ComboBox<GetFinancialCategoryDto>
            valueKey="id"
            labelKey="name"
            options={categories}
            selected={categories.find(
              (category) => category.id === categoryId,
            )}
            onSelectOption={(category) =>
              setCategoryId(category?.id ?? "")
            }
            quickCreateTarget={categoryQuickCreateTarget}
            disabled={isLoadingCategories}
            placeholder={
              isLoadingCategories
                ? i18n["Pt-Br"].Screen.UI.Loading
                : categoriesLoadFailed
                  ? ReportKey.messages.loadCategoriesError
                  : categories.length
                    ? ReportKey.filters.selectCategory
                    : ReportKey.filters.noCategories
            }
            className="h-10 rounded-md border border-gray-300 bg-white px-3 font-normal"
          />
        </label>
      </ReportFilterForm>

      {reportGenerated && (
        <ReportResults
          title={title}
          columns={columns}
          rows={rows}
          summary={summary}
        />
      )}
    </div>
  );
}
