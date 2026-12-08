
// Copyright (c) 2026-08-15
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { type JSX, useCallback, useEffect, useMemo, useState } from "react";

import { AccountType, FinancialFlowType } from "@/app/web/constants/enum";
import {
  CreateFinancialEntryDto,
  GetFinancialEntryDto,
  UpdateFinancialEntryDto,
} from "@/app/web/dto/general.dto";

import Input, { InputType } from "../../input/input";
import ComboBox from "../../combobox/combobox";
import FileUpload from "../../uploadFile/uploadFile";
import Button, { ButtonStatusEnum } from "../../button/button";
import SelectReceivedChecks from "../../selectReceivedChecks/selectReceivedChecks";

import { financialCategoryService } from "@/app/web/services/financialCategoryService/financialCategoryService";
import { customerService } from "@/app/web/services/customerService/customerService";
import { bankService } from "@/app/web/services/bankService/bankService";

import {
  SelectComboboxCustomerTypeProps,
  SelectComboboxFinancialFlowTypeProps,
} from "../upsert-financial-category/upsert-financial-category";

import { i18n } from "@/app/web/constants/i18n";
import { GetCustomerDto } from "@/app/web/dto/customer.dto";
import { CreateReceivedCheckDTO } from "@/app/web/dto/receive-check.dto";
import {
  CreateCashBookDto,
  UpdateCashBookDto,
} from "@/app/web/dto/cash-book.dto";
import useCustomers from "@/app/web/hook/customer";
import useFinancialCategories from "@/app/web/hook/financialCategory";
import useBanks from "@/app/web/hook/bank";
import useEmployees from "@/app/web/hook/employee";
import type { QuickCreateTarget } from "@/app/web/context/quick-create-context";

export type UpsertFinancialEntryModalProps = {
  onClose: () => void;
  accountType: AccountType;
  data?: GetFinancialEntryDto;
  onUpdate: (data: UpdateFinancialEntryDto | UpdateCashBookDto) => void;
  onRegister: (data: CreateFinancialEntryDto | CreateCashBookDto) => void;
};

type PaymentRecipientType = "employee" | "other";

type SelectOption = {
  id: string;
  name: string;
  list?: string[];
};

type FinancialEntryForm = {
  id?: string;
  file?: File;
  value: number;
  title: string;
  recipientName?: string;
  employeeId?: string;
  createdAt?: Date;
  description: string;
  accountId?: string;
  financialCategoryId?: string;
  customer: Partial<GetCustomerDto>;
};

const { cancel, register, update } = i18n["Pt-Br"].Components.Modal.Generic;
const { fields, messages } =
  i18n["Pt-Br"].Components.Modal.UpsertFinancialEntryModal;
const FinancialEntryFormKey = i18n["Pt-Br"].Screen.UI.Forms.FinancialEntry;
const paymentRecipientTypeOptions: {
  id: PaymentRecipientType;
  name: string;
}[] = [
  { id: "employee", name: fields.employeeRecipient },
  { id: "other", name: fields.otherRecipient },
];

const initialFormData: FinancialEntryForm = {
  value: 0,
  title: "",
  customer: {
    id: "",
    name: "",
  },
  description: "",
};

export function UpsertFinancialEntryModal({
  data,
  accountType,
  onClose,
  onUpdate,
  onRegister,
}: UpsertFinancialEntryModalProps): JSX.Element {
  const [showCalendar, setShowCalendar] = useState(false);

  const [optionsFinancialEntry, setOptionsFinancialEntry] = useState<
    SelectComboboxFinancialFlowTypeProps[]
  >([]);
  const [selectedFinancialEntry, setSelectedFinancialEntry] =
    useState<SelectComboboxFinancialFlowTypeProps | undefined>();

  const [optionsCustomer, setOptionsCustomer] = useState<
    SelectComboboxCustomerTypeProps[]
  >([]);
  const [selectedCustomer, setSelectedCustomer] =
    useState<SelectComboboxCustomerTypeProps | undefined>();

  const [bankOptions, setBankOptions] = useState<SelectOption[]>([]);
  const [selectBankOption, setSelectBankOption] = useState<SelectOption>();

  const [agencyOptions, setAgencyOptions] = useState<SelectOption[]>([]);
  const [selectAgencyOption, setSelectAgencyOption] = useState<SelectOption>();

  const { banks } = useBanks();
  const { customers } = useCustomers();
  const { employees } = useEmployees();
  const { financialCategories } = useFinancialCategories();
  const [paymentRecipientType, setPaymentRecipientType] =
    useState<PaymentRecipientType>("other");
  const employeeOptions = useMemo(
    () =>
      employees.flatMap((employee) =>
        employee.id ? [{ id: employee.id, name: employee.name }] : [],
      ),
    [employees],
  );

  const [financialEntry, setFinancialEntry] =
    useState<FinancialEntryForm>(() => {
      if (!data) {
        return initialFormData;
      }

      return {
        id: data.id,
        value: data.value,
        title: data.title,
        createdAt: data.createdAt,
        accountId: data.account?.id,
        customer: {
          id: data.customer?.id ?? "",
          name: data.customer?.name ?? "",
        },
        description: data.description,
        financialCategoryId: data.financialCategory?.id,
      };
    });

  const [receivedCheck, setRecevidedCheck] =
    useState<CreateReceivedCheckDTO>();

  const [receivedCheckIds, setReceivedCheckIds] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const isRegister = !data;

  const isIncome =
    selectedFinancialEntry?.value === FinancialFlowType.IN;

  const isReceivedCheck =
    accountType === AccountType.CASHBOOK &&
    selectedFinancialEntry?.label === "Recebimento de cheque de terceiro";

  const isPaymentCheck =
    accountType === AccountType.CASHBOOK &&
    selectedFinancialEntry?.label === "Pagamento com cheque de terceiro";

  const handleGetAllBanks = useCallback(async (): Promise<void> => {
    setBankOptions(
      banks.map(({ id, name, agencies }) => ({
        id,
        name,
        list: agencies ?? [],
      })),
    );
  }, [banks]);

  const handleGetCustomerList = useCallback(
    async (): Promise<void> => {
      const customersList: SelectComboboxCustomerTypeProps[] =
        customers.map((item) => ({
          id: item.id,
          label: item.name,
        }));

      setOptionsCustomer(customersList);

      if (data?.customer?.id) {
        setSelectedCustomer(
          customersList.find((item) => item.id === data.customer?.id),
        );
      }
    },
    [customers, data?.customer?.id],
  );

  const handleGetFinancialCategoryList = useCallback(
    async (): Promise<void> => {

      const categories: SelectComboboxFinancialFlowTypeProps[] =
        financialCategories
          .filter((item) => item.accountType === accountType)
          .map((item) => ({
            id: item.id,
            label: item.name,
            value: item.financialFlowType,
          }));

      setOptionsFinancialEntry(categories);

      if (data?.financialCategory?.id) {
        setSelectedFinancialEntry(
          categories.find(
            (item) => item.id === data.financialCategory?.id,
          ),
        );
      }
    },
    [accountType, data?.financialCategory?.id, financialCategories],
  );

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setLoading(true);
      setFormError("");

      try {
        await Promise.all([
          handleGetAllBanks(),
          handleGetCustomerList(),
          handleGetFinancialCategoryList(),
        ]);
      } catch {
        setFormError(messages.loadCategoriesError);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [
    handleGetAllBanks,
    handleGetCustomerList,
    handleGetFinancialCategoryList,
  ]);

  const handleSetFinancialEntry = (
    values: Partial<FinancialEntryForm>,
  ): void => {
    setFinancialEntry((current) => ({
      ...current,
      ...values,
    }));

    setFormError("");
  };

  const handlePaymentCheckTotalChange = useCallback((total: number): void => {
    setFinancialEntry((current) => ({
      ...current,
      value: total,
    }));
    setFormError("");
  }, []);

  const handlePaymentRecipientTypeChange = (
    option?: { id: PaymentRecipientType; name: string },
  ): void => {
    if (!option) return;

    setPaymentRecipientType(option.id);
    handleSetFinancialEntry({
      employeeId: undefined,
      recipientName: undefined,
    });
  };

  const handlePaymentEmployeeChange = (option?: SelectOption): void => {
    handleSetFinancialEntry({
      employeeId: option?.id,
      recipientName: undefined,
    });
  };

  const handleSetReceivedCheck = (
    values: Partial<CreateReceivedCheckDTO>,
  ): void => {
    setRecevidedCheck((current) => ({
      ...(current ?? ({} as CreateReceivedCheckDTO)),
      ...values,
    }));
  };

  const handleSetSelectFinancialEntryOption = (
    option?: SelectComboboxFinancialFlowTypeProps,
  ): void => {
    setSelectedFinancialEntry(option);

    handleSetFinancialEntry({
      financialCategoryId: option?.id,
      customer:
        option?.value === FinancialFlowType.IN
          ? financialEntry.customer
          : { id: "", name: "" },
    });

    if (option?.value !== FinancialFlowType.IN) {
      setSelectedCustomer(undefined);
    }

    if (option?.label !== "Recebimento de cheque de terceiro") {
      setSelectBankOption(undefined);
      setSelectAgencyOption(undefined);
      setAgencyOptions([]);
      setRecevidedCheck(undefined);
    }

    if (option?.label !== "Pagamento com cheque de terceiro") {
      setReceivedCheckIds([]);
    }
  };

  const handleSetSelectCustomerOption = (
    option?: SelectComboboxCustomerTypeProps,
  ): void => {
    setSelectedCustomer(option);

    handleSetFinancialEntry({
      customer: {
        id: option?.id,
        name: option?.label,
      },
    });
  };

  const handleSelectBank = (option?: SelectOption): void => {
    setSelectBankOption(option);
    setSelectAgencyOption(undefined);

    setAgencyOptions(
      (option?.list ?? []).map((agency) => ({
        id: agency,
        name: agency,
      })),
    );

    handleSetReceivedCheck({
      bankId: option?.id,
      agency: undefined,
    });
  };

  const handleSelectAgency = (option?: SelectOption): void => {
    setSelectAgencyOption(option);

    handleSetReceivedCheck({
      agency: option?.name,
    });
  };

  const financialCategoryQuickCreateTarget: QuickCreateTarget = {
    entity: "financial-category",
    onCreated: (result) => {
      if (result.entity === "financial-category") {
        handleSetSelectFinancialEntryOption({
          id: result.item.id,
          label: result.item.name,
          value: result.item.financialFlowType,
        });
      }
    },
  };

  const customerQuickCreateTarget: QuickCreateTarget = {
    entity: "customer",
    onCreated: (result) => {
      if (result.entity === "customer") {
        handleSetSelectCustomerOption({
          id: result.item.id,
          label: result.item.name,
        });
      }
    },
  };

  const bankQuickCreateTarget: QuickCreateTarget = {
    entity: "bank",
    onCreated: (result) => {
      if (result.entity === "bank") {
        handleSelectBank({
          id: result.item.id,
          name: result.item.name,
          list: result.item.agencies,
        });
      }
    },
  };

  const handleValueChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    const value = event.target.value
      .replace(/\s/g, "")
      .replace("R$", "")
      .replace(/\./g, "")
      .replace(",", ".");

    handleSetFinancialEntry({
      value: Number(value) || 0,
    });
  };

  const handleSetGoodForAt = (value: Date | string | number): void => {
    if (!value) return;

    const goodForAt = value instanceof Date ? value : new Date(value);

    if (Number.isNaN(goodForAt.getTime())) return;

    handleSetReceivedCheck({ goodForAt });
  };

  const handleUpsertFinancialEntry = (): void => {
    const title = financialEntry.title.trim();

    if (!title) {
      setFormError(messages.requiredTitle);
      return;
    }

    if (!financialEntry.financialCategoryId) {
      setFormError(messages.requiredCategory);
      return;
    }

    if (!Number.isFinite(financialEntry.value) || financialEntry.value <= 0) {
      setFormError(messages.invalidValue);
      return;
    }

    if (isPaymentCheck && receivedCheckIds.length === 0) {
      setFormError(FinancialEntryFormKey.paymentCheckRequired);
      return;
    }

    if (isPaymentCheck) {
      const hasRecipient =
        paymentRecipientType === "employee"
          ? Boolean(financialEntry.employeeId)
          : Boolean(financialEntry.recipientName?.trim());

      if (!hasRecipient) {
        setFormError(
          paymentRecipientType === "employee"
            ? messages.requiredEmployeeRecipient
            : messages.requiredRecipient,
        );
        return;
      }
    }

    const payload = {
      title,
      ...(isPaymentCheck
        ? {
            recipientName:
              paymentRecipientType === "other"
                ? financialEntry.recipientName?.trim()
                : undefined,
            employeeId:
              paymentRecipientType === "employee"
                ? financialEntry.employeeId
                : undefined,
          }
        : {}),
      value: financialEntry.value,
      description: financialEntry.description,
      file: financialEntry.file,
      financialCategoryId: financialEntry.financialCategoryId,
      ...(isIncome && financialEntry.customer.id
        ? { customerId: financialEntry.customer.id }
        : {}),
    };
    const receivedCheckPayload =
      isReceivedCheck && receivedCheck
        ? { ...receivedCheck, amount: financialEntry.value }
        : receivedCheck;

    if (financialEntry.id) {
      if (accountType === AccountType.CASHBOOK) {
        onUpdate({
          ...payload,
          id: financialEntry.id,
          accountId: financialEntry.accountId,
          customerId: financialEntry?.customer?.id,
          receivedCheck: receivedCheckPayload,
          receivedCheckIds,
        });

        return;
      }

      onUpdate({
        ...payload,
        id: financialEntry.id,
        accountId: financialEntry.accountId,
        customerId: financialEntry?.customer?.id,
      });

      return;
    }

    if (accountType === AccountType.CASHBOOK) {
      onRegister({
        ...payload,
        accountId: financialEntry.accountId ?? "",
        customerId: financialEntry?.customer?.id ?? "",
        receivedCheck: receivedCheckPayload,
        receivedCheckIds,
      });

      return;
    }

    onRegister({
      ...payload,
      accountId: financialEntry.accountId ?? "",
      customerId: financialEntry?.customer?.id ?? "",
    });
  };

  return (
    <div className="flex w-full min-w-0 flex-col">
      <div className="mt-10 mb-6 flex min-h-[25rem] w-300 max-w-full flex-col gap-5 rounded-2xl bg-gray-100 p-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-5">
          <Input
            className="w-full"
            name={fields.descriptionStatement}
            value={financialEntry.title}
            onChange={(event) =>
              handleSetFinancialEntry({
                title: event.target.value,
              })
            }
          />

          <Input
            className="w-full"
            name={fields.notes}
            inputType={InputType.Annotation}
            value={financialEntry.description}
            onChange={(event) =>
              handleSetFinancialEntry({
                description: event.target.value,
              })
            }
          />

          <ComboBox
            options={optionsFinancialEntry}
            valueKey="id"
            labelKey="label"
            selected={selectedFinancialEntry}
            name={fields.category}
            disabled={loading}
            onSelectOption={handleSetSelectFinancialEntryOption}
            quickCreateTarget={financialCategoryQuickCreateTarget}
          />

          {isIncome && (
            <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0 sm:col-span-2">
                <ComboBox<SelectComboboxCustomerTypeProps>
                  options={optionsCustomer}
                  valueKey="id"
                  labelKey="label"
                  selected={selectedCustomer}
                  name={fields.customer}
                  disabled={loading}
                  onSelectOption={handleSetSelectCustomerOption}
                  quickCreateTarget={customerQuickCreateTarget}
                />
              </div>

              {isReceivedCheck && (
                <>
                  <div className="min-w-0">
                    <ComboBox<SelectOption>
                      valueKey="id"
                      labelKey="name"
                      options={bankOptions}
                      selected={selectBankOption}
                      placeholder={FinancialEntryFormKey.selectBank}
                      disabled={loading}
                      onSelectOption={handleSelectBank}
                      quickCreateTarget={bankQuickCreateTarget}
                    />
                  </div>

                  <div className="min-w-0">
                    <ComboBox<SelectOption>
                      valueKey="id"
                      labelKey="name"
                      selected={selectAgencyOption}
                      options={agencyOptions}
                      disabled={loading || !selectBankOption}
                      onSelectOption={handleSelectAgency}
                      placeholder={FinancialEntryFormKey.selectAgency}
                    />
                  </div>

                  <div className="min-w-0">
                    <Input
                      className="w-full"
                      inputType={InputType.CheckNumber}
                      onChange={(event) =>
                        handleSetReceivedCheck({
                          checkNumber: event.target.value,
                        })
                      }
                      value={receivedCheck?.checkNumber}
                      name={FinancialEntryFormKey.checkNumber}
                    />
                  </div>

                  <div className="min-w-0">
                    <Input
                      className="w-full"
                      inputType={InputType.Date}
                      showCalendar={showCalendar}
                      value={receivedCheck?.goodForAt}
                      onValueChange={handleSetGoodForAt}
                      name={FinancialEntryFormKey.goodForDate}
                      onCalendarVisibilityChange={setShowCalendar}
                    />
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <Input
                      className="w-full"
                      inputType={InputType.Money}
                      value={receivedCheck?.amount ?? financialEntry.value}
                      onValueChange={(value) => {
                        if (typeof value !== "number") return;

                        handleSetReceivedCheck({ amount: value });
                        handleSetFinancialEntry({ value });
                      }}
                      name={FinancialEntryFormKey.checkAmount}
                    />
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <Input
                      className="w-full"
                      value={receivedCheck?.notes}
                      inputType={InputType.Annotation}
                      name={FinancialEntryFormKey.checkNotes}
                      onChange={(event) =>
                        handleSetReceivedCheck({
                          notes: event.target.value,
                        })
                      }
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {isPaymentCheck && (
            <>
              <ComboBox
                options={paymentRecipientTypeOptions}
                valueKey="id"
                labelKey="name"
                selected={paymentRecipientTypeOptions.find(
                  ({ id }) => id === paymentRecipientType,
                )}
                name={fields.recipientType}
                onSelectOption={handlePaymentRecipientTypeChange}
              />
              {paymentRecipientType === "employee" ? (
                <ComboBox<SelectOption>
                  options={employeeOptions}
                  valueKey="id"
                  labelKey="name"
                  selected={employeeOptions.find(
                    ({ id }) => id === financialEntry.employeeId,
                  )}
                  name={fields.recipient}
                  placeholder={fields.selectEmployee}
                  onSelectOption={handlePaymentEmployeeChange}
                />
              ) : (
                <Input
                  className="w-full"
                  name={fields.recipient}
                  value={financialEntry.recipientName ?? ""}
                  onChange={(event) =>
                    handleSetFinancialEntry({
                      recipientName: event.target.value,
                    })
                  }
                />
              )}
              <SelectReceivedChecks
                selectedIds={receivedCheckIds}
                onChange={setReceivedCheckIds}
                onTotalChange={handlePaymentCheckTotalChange}
                disabled={loading}
              />
            </>
          )}

          {loading && (
            <p className="text-sm text-gray-500">
              {messages.loadingCategories}
            </p>
          )}

          <Input
            className="w-full"
            name={fields.value}
            inputType={InputType.Money}
            value={financialEntry.value}
            disabled={isPaymentCheck || isReceivedCheck}
            onChange={handleValueChange}
          />
        </div>

        <div className="flex w-full shrink-0 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-4 lg:w-[18.75rem]">
          <FileUpload
            maxSizeInMB={10}
            value={financialEntry.file}
            onChange={(file) =>
              handleSetFinancialEntry({
                file: file ?? undefined,
              })
            }
          />
        </div>
      </div>

      {formError && (
        <p className="mb-4 text-sm text-red-600">
          {formError}
        </p>
      )}

      <div className="flex w-full flex-wrap justify-end gap-3">
        <Button
          text={cancel}
          onPress={onClose}
          status={ButtonStatusEnum.CANCEL}
        />

        <Button
          text={isRegister ? register : update}
          status={
            isRegister
              ? ButtonStatusEnum.CONFIRM
              : ButtonStatusEnum.UPDATE
          }
          onPress={handleUpsertFinancialEntry}
        />
      </div>
    </div>
  );
}
