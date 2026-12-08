// Copyright (c) 2026-03-16
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { useEffect, useState } from "react";
import Button from "../../button/button";
import Input, { InputType } from "../../input/input";
import { i18n } from "@/app/web/constants/i18n";
import ComboBox from "../../combobox/combobox";
import { CreateEmployeeAdvanceDto } from "@/app/web/dto/employee-advance.dto";
import useFinancialCategories from "@/app/web/hook/financialCategory";
import { AccountType } from "@/app/web/constants/enum";
import type { QuickCreateTarget } from "@/app/web/context/quick-create-context";

const { Register } = i18n["Pt-Br"].Components.Modal.EmployeeAdvanced;
const { cancel, register } = i18n["Pt-Br"].Components.Modal.Generic;

type SelectOption = {
  id: string;
  name: string;
};

export function parseMoney(value: string | number): number {
  if (typeof value === "number") {
    return Number(value.toFixed(2));
  }

  if (!value) return 0;

  let cleaned = value.replace(/\s/g, "").replace("R$", "").trim();

  if (cleaned.includes(",")) {
    cleaned = cleaned.replace(/\./g, "").replace(",", ".");
  }

  const numberValue = Number(cleaned);

  if (isNaN(numberValue)) return 0;

  return Number(numberValue.toFixed(2));
}

export type RegisterEmployeeAdvanceProps = {
  employeeId: string;
  employeeName: string;
  onClose: () => void;
  onRegister: (data: CreateEmployeeAdvanceDto) => Promise<void>;
};

export default function RegisterEmployeeAdvanceModal({
  employeeId,
  employeeName,
  onClose,
  onRegister,
}: Readonly<RegisterEmployeeAdvanceProps>) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");

  const [financialCategoryOptions, setFinancialCategoryOptions] =
    useState<SelectOption[]>([]);

  const [selectedOption, setSelectedOption] = useState<SelectOption>();

  const { financialCategories } = useFinancialCategories();

  useEffect(() => {
    setName(employeeName);
    handleGetAllAdvanceReason();
  }, [employeeName, financialCategories]);

  const handleGetAllAdvanceReason = async (): Promise<void> => {
    const options: SelectOption[] = financialCategories
      .filter((item) => item.accountType === AccountType.EMPLOYEE)
      .map((item) => ({
        id: item.id,
        name: item.name,
      }));

    setFinancialCategoryOptions(options)
  };

  const handleRegisterAdvanceEmployee = async (): Promise<void> => {
    if (!selectedOption) return;

    await onRegister({
      employeeId,
      amount: parseMoney(amount),
      financialCategoryId: selectedOption.id
    });
  };

  const financialCategoryQuickCreateTarget: QuickCreateTarget = {
    entity: "financial-category",
    onCreated: (result) => {
      if (result.entity === "financial-category") {
        const option = { id: result.item.id, name: result.item.name };
        setFinancialCategoryOptions((current) => [
          ...current.filter(({ id }) => id !== option.id),
          option,
        ]);
        setSelectedOption(option);
      }
    },
  };

  return (
    <div className="flex flex-col w-full gap-2">
      <Input
        disabled
        value={name}
        className="flex-1"
        name={Register.inputNamePlaceholder}
      />

      <ComboBox
        valueKey="id"
        labelKey="name"
        selected={selectedOption}
        options={financialCategoryOptions}
        onSelectOption={setSelectedOption}
        quickCreateTarget={financialCategoryQuickCreateTarget}
      />

      <Input
        value={amount}
        inputType={InputType.Money}
        name={Register.inputAmountPlaceholder}
        className="flex-1 appearance-none no-spinner"
        onChange={(e) => {
          setAmount(e.target.value);
        }}
      />

      <div className="mt-6 flex justify-end gap-4">
        <Button text={cancel} onPress={onClose} />

        <Button
          text={register}
          onPress={handleRegisterAdvanceEmployee}
          disabled={!selectedOption || parseMoney(amount) <= 0}
        />
      </div>
    </div>
  );
}
