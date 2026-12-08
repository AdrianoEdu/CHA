
// Copyright (c) 2026-10-17
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { ChangeEvent, JSX, useMemo, useState } from "react";
import { FinancialFlowType, RecipientTypeEnum } from "@/app/web/constants/enum";
import { CreatePaymentDto, UpdatePaymentDto } from "@/app/web/dto/payment";
import Input, { InputType } from "../../input/input";
import ComboBox from "../../combobox/combobox";
import { UsersIcon } from "@/app/web/icons";
import Button, { ButtonStatusEnum } from "../../button/button";
import ComboBoxIcon, { ComboBoxIconOption } from "../../ComboboxIcon/ComboboxIcon";
import useCustomers from "@/app/web/hook/customer";
import useFinancialCategories from "@/app/web/hook/financialCategory";
import useEmployees from "@/app/web/hook/employee";
import { i18n } from "@/app/web/constants/i18n";
import type { QuickCreateTarget } from "@/app/web/context/quick-create-context";

const PaymentModalKey = i18n["Pt-Br"].Screen.UI.Forms.Payment;

type SelectOption = {
  id: string;
  name: string;
};

interface PaymentModalProps {
  data?: UpdatePaymentDto;
  onClose: () => void;
  onEdit: (data: UpdatePaymentDto) => void;
  onRegister: (data: CreatePaymentDto) => void;
}

const recipientOptions: ComboBoxIconOption[] = [
  {
    value: RecipientTypeEnum.EMPLOYEE,
    label: PaymentModalKey.recipientEmployee,
    description: PaymentModalKey.recipientEmployeeDescription,
    icon: <UsersIcon />,
  },
  {
    value: RecipientTypeEnum.CUSTOMER,
    label: PaymentModalKey.recipientCustomer,
    description: PaymentModalKey.recipientCustomerDescription,
    icon: <UsersIcon />,
  },
];

function parseMoneyToNumber(value: string): number {
  if (!value) return 0;

  const normalizedValue = value
    .replace(/\s/g, "")
    .replace("R$", "")
    .replace(/\./g, "")
    .replace(",", ".")
    .trim();

  const amount = Number(normalizedValue);

  return Number.isFinite(amount) ? amount : 0;
}

export default function UpsertPaymentModal({
  data,
  onEdit,
  onClose,
  onRegister,
}: PaymentModalProps): JSX.Element {
  const isEdit = Boolean(data);

  const [activeCalendar, setActiveCalendar] = useState<
    "dueDate" | "paidAt" | null
  >(null);

  const [recipientType, setRecipientType] = useState<RecipientTypeEnum>(
    () =>
      data?.customerId
        ? RecipientTypeEnum.CUSTOMER
        : RecipientTypeEnum.EMPLOYEE,
  );

  const { customers } = useCustomers();
  const { employees } = useEmployees();
  const { financialCategories } = useFinancialCategories();

  const optionCustomer = useMemo(
    () =>
      customers.map((item) => ({
        id: item.id,
        name: item.name,
      })),
    [customers],
  );
  const optionEmployee = useMemo(
    () =>
      employees.map((item) => ({
        id: item.id ?? "",
        name: item.name,
      })),
    [employees],
  );
  const optionsFinancialCategory = useMemo(
    () =>
      financialCategories
        .filter((item) => item.financialFlowType === FinancialFlowType.OUT)
        .map((item) => ({
          id: item.id,
          name: item.name,
        })),
    [financialCategories],
  );

  const [paymentList, setPaymentList] = useState<UpdatePaymentDto>({
    id: data?.id ?? "",
    name: data?.name ?? "",
    amount: data?.amount ?? 0,
    customerId: data?.customerId ?? "",
    employeeId: data?.employeeId ?? "",
    paidAt: data?.paidAt,
    dueDate: data?.dueDate,
    financialCategoryId: data?.financialCategoryId ?? "",
    referenceMonth: data?.referenceMonth,
    recurringPaymentId: data?.recurringPaymentId,
  });

  const handleSetPayment = (value: Partial<UpdatePaymentDto>): void => {
    setPaymentList((prev) => ({
      ...prev,
      ...value,
    }));
  };

  const handleSetAmount = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    handleSetPayment({
      amount: parseMoneyToNumber(e.target.value),
    });
  };

  const handleSetName = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    handleSetPayment({
      name: e.target.value,
    });
  };

  const handleSetDueDate = (value: Date | string | number): void => {
    handleSetPayment({
      dueDate: new Date(value)
    });
  };

  const handleSetPaidAt = (value: Date | string | number): void => {
    handleSetPayment({
      paidAt: new Date(value),
    });
  };

  const handleSelectFinancialCategory = (
    option?: SelectOption,
  ): void => {
    handleSetPayment({
      financialCategoryId: option?.id,
    });
  };

  const handleSelectCustomer = (option?: SelectOption): void => {
    handleSetPayment({
      customerId: option?.id,
      employeeId: undefined,
    });
  };

  const handleSelectEmployee = (option?: SelectOption): void => {
    handleSetPayment({
      employeeId: option?.id,
      customerId: undefined,
    });
  };

  const financialCategoryQuickCreateTarget: QuickCreateTarget = {
    entity: "financial-category",
    onCreated: (result) => {
      if (result.entity === "financial-category") {
        handleSelectFinancialCategory({
          id: result.item.id,
          name: result.item.name,
        });
      }
    },
  };

  const employeeQuickCreateTarget: QuickCreateTarget = {
    entity: "employee",
    onCreated: (result) => {
      if (result.entity === "employee") {
        handleSelectEmployee({
          id: result.item.id,
          name: result.item.name,
        });
      }
    },
  };

  const customerQuickCreateTarget: QuickCreateTarget = {
    entity: "customer",
    onCreated: (result) => {
      if (result.entity === "customer") {
        handleSelectCustomer({
          id: result.item.id,
          name: result.item.name,
        });
      }
    },
  };

  const handleUpsertPayment = (): void => {
    const { id, ...paymentData } = paymentList;

    if (isEdit) {
      onEdit({
        id,
        ...paymentData,
      });

      return;
    }

    onRegister({
      name: paymentList.name ?? "",
      amount: paymentList.amount ?? 0,
      customerId:
        recipientType === RecipientTypeEnum.CUSTOMER
          ? paymentList.customerId || undefined
          : undefined,
      employeeId:
        recipientType === RecipientTypeEnum.EMPLOYEE
          ? paymentList.employeeId || undefined
          : undefined,
      paidAt: paymentList.paidAt,
      referenceMonth: paymentList.referenceMonth,
      dueDate: paymentList.dueDate ?? new Date(),
      recurringPaymentId: paymentList.recurringPaymentId || undefined,
      financialCategoryId: paymentList.financialCategoryId ?? "",
    });
  };

  return (
    <div
      className={`flex flex-col p-6 space-y-2 gap-4 ${activeCalendar ? "min-h-175" : ""
        }`}
    >
      <h2 className="text-lg font-semibold">
        {isEdit ? PaymentModalKey.updateTitle : PaymentModalKey.registerTitle}
      </h2>

      <Input
        className="flex-1"
        onChange={handleSetName}
        inputType={InputType.Text}
        value={paymentList.name}
        name={PaymentModalKey.reason}
      />

      <Input
        className="flex-1"
        inputType={InputType.Date}
        showCalendar={activeCalendar === "dueDate"}
        value={paymentList.dueDate}
        onValueChange={handleSetDueDate}
        name={PaymentModalKey.dueDate}
        onCalendarVisibilityChange={(visible) =>
          setActiveCalendar(visible ? "dueDate" : null)
        }
      />

      <Input
        className="flex-1"
        inputType={InputType.Date}
        showCalendar={activeCalendar === "paidAt"}
        value={paymentList.paidAt}
        onValueChange={handleSetPaidAt}
        name={PaymentModalKey.paidAt}
        onCalendarVisibilityChange={(visible) =>
          setActiveCalendar(visible ? "paidAt" : null)
        }
      />

      <ComboBox<SelectOption>
        valueKey="id"
        labelKey="name"
        selected={optionsFinancialCategory.find(
          ({ id }) => id === paymentList.financialCategoryId,
        )}
        options={optionsFinancialCategory}
        name={PaymentModalKey.financialCategory}
        onSelectOption={handleSelectFinancialCategory}
        quickCreateTarget={financialCategoryQuickCreateTarget}
      />

      <div className="flex flex-row w-full h-[0.25] bg-gray-300" />

      <ComboBoxIcon
        name={PaymentModalKey.recipient}
        description={PaymentModalKey.recipientDescription}
        icon={<UsersIcon />}
        value={recipientType}
        options={recipientOptions}
        onChange={(value) => {
          const nextRecipientType = value as RecipientTypeEnum;
          setRecipientType(nextRecipientType);
          handleSetPayment({
            employeeId:
              nextRecipientType === RecipientTypeEnum.EMPLOYEE
                ? paymentList.employeeId || undefined
                : undefined,
            customerId:
              nextRecipientType === RecipientTypeEnum.CUSTOMER
                ? paymentList.customerId || undefined
                : undefined,
          });
        }}
      />

      {recipientType === RecipientTypeEnum.EMPLOYEE && (
        <ComboBox<SelectOption>
          valueKey="id"
          labelKey="name"
          options={optionEmployee}
          name={PaymentModalKey.employee}
          onSelectOption={handleSelectEmployee}
          selected={optionEmployee.find(
            ({ id }) => id === paymentList.employeeId,
          )}
          quickCreateTarget={employeeQuickCreateTarget}
        />
      )}

      {recipientType === RecipientTypeEnum.CUSTOMER && (
        <ComboBox<SelectOption>
          valueKey="id"
          labelKey="name"
          options={optionCustomer}
          name={PaymentModalKey.customer}
          onSelectOption={handleSelectCustomer}
          selected={optionCustomer.find(
            ({ id }) => id === paymentList.customerId,
          )}
          quickCreateTarget={customerQuickCreateTarget}
        />
      )}

      <Input
        type="number"
        className="flex-1"
        name={PaymentModalKey.amount}
        value={paymentList.amount}
        inputType={InputType.Number}
        onChange={handleSetAmount}
      />

      <div className="flex justify-end gap-2 pt-4">
        <Button
          text="Cancelar"
          onClick={onClose}
          status={ButtonStatusEnum.CANCEL}
        />

        <Button
          className="px-4 py-2"
          onClick={handleUpsertPayment}
          text={isEdit ? i18n["Pt-Br"].Components.Modal.Generic.update : i18n["Pt-Br"].Components.Modal.Generic.confirm}
          status={isEdit ? ButtonStatusEnum.UPDATE : ButtonStatusEnum.CONFIRM}
        />
      </div>
    </div>
  );
}
