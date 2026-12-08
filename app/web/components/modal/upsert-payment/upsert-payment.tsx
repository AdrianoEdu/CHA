
// Copyright (c) 2026-10-17
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { ChangeEvent, JSX, useEffect, useState } from "react";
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

  const [loading, setLoading] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);

  const [recipientType, setRecipientType] = useState<RecipientTypeEnum>(
    () =>
      data?.customerId
        ? RecipientTypeEnum.CUSTOMER
        : RecipientTypeEnum.EMPLOYEE,
  );

  const [optionCustomer, setOptionCustomer] = useState<SelectOption[]>([]);
  const [optionEmployee, setOptionEmployee] = useState<SelectOption[]>([]);
  const [optionsFinancialCategory, setOptionsFinancialCategory] = useState<
    SelectOption[]
  >([]);

  const { customers } = useCustomers();
  const { employees } = useEmployees();
  const { financialCategories } = useFinancialCategories();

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

  useEffect(() => {
    const handleGetFinancialCategory = async (): Promise<void> => {
      setOptionsFinancialCategory(
        financialCategories
          .filter((item) => item.financialFlowType === FinancialFlowType.OUT)
          .map((item) => ({
            id: item.id,
            name: item.name,
          })),
      );
    };

    handleGetFinancialCategory();
  }, []);

  useEffect(() => {
    let isMounted = true;

    const handleGetRecipients = async (): Promise<void> => {
      setLoading(true);

      try {
        if (recipientType === RecipientTypeEnum.EMPLOYEE) {
          if (!isMounted || optionEmployee.length) return;

          setOptionEmployee(
            employees.map((item) => ({
              id: item.id ?? "",
              name: item.name,
            })),
          );
        }

        if (recipientType === RecipientTypeEnum.CUSTOMER) {
          if (!isMounted || optionCustomer.length) return;

          setOptionCustomer(
            customers.map((item) => ({
              id: item.id,
              name: item.name,
            })),
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    handleGetRecipients();

    return () => {
      isMounted = false;
    };
  }, [recipientType]);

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
    });
  };

  const handleSelectEmployee = (option?: SelectOption): void => {
    handleSetPayment({
      employeeId: option?.id,
    });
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
      customerId: paymentList.customerId ?? "",
      employeeId: paymentList.employeeId ?? "",
      paidAt: paymentList.paidAt ?? new Date(),
      referenceMonth: paymentList.referenceMonth,
      dueDate: paymentList.dueDate ?? new Date(),
      recurringPaymentId: paymentList.recurringPaymentId ?? "",
      financialCategoryId: paymentList.financialCategoryId ?? "",
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col flex-1 justify-center items-center">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin mb-4" />
        <p className="text-gray-700 font-medium">{i18n["Pt-Br"].Screen.UI.Loading}</p>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col p-6 space-y-2 gap-4 ${showCalendar ? "min-h-175" : ""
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
        onlyDay
        className="flex-1"
        inputType={InputType.Date}
        showCalendar={showCalendar}
        value={paymentList.dueDate}
        onValueChange={handleSetDueDate}
        name={PaymentModalKey.dueDate}
        onCalendarVisibilityChange={setShowCalendar}
      />

      <Input
        onlyDay
        className="flex-1"
        inputType={InputType.Date}
        showCalendar={showCalendar}
        value={paymentList.paidAt}
        onValueChange={handleSetPaidAt}
        name={PaymentModalKey.paidAt}
        onCalendarVisibilityChange={setShowCalendar}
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
      />

      <div className="flex flex-row w-full h-[0.25] bg-gray-300" />

      <ComboBoxIcon
        name={PaymentModalKey.recipient}
        description={PaymentModalKey.recipientDescription}
        icon={<UsersIcon />}
        value={recipientType}
        options={recipientOptions}
        onChange={(value) => setRecipientType(value as RecipientTypeEnum)}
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
