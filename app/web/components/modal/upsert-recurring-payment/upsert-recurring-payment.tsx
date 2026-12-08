
// Copyright (c) 2026-11-07
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import {
  type ChangeEvent,
  type JSX,
  useCallback,
  useEffect,
  useState,
} from "react";

import Input, { InputType } from "../../input/input";
import Button, { ButtonStatusEnum } from "../../button/button";
import ComboBox from "../../combobox/combobox";

import {
  BusinessDayAdjustment,
  RecurringPaymentDateType,
} from "@/app/web/constants/enum";

import {
  type CreateRecurringPaymentDto,
  type UpdateRecurringPaymentDto,
} from "@/app/web/dto/recurring-payment";

import { CalendarIcon, UsersIcon } from "@/app/web/icons";
import { i18n } from "@/app/web/constants/i18n";
import useEmployees from "@/app/web/hook/employee";
import type { QuickCreateTarget } from "@/app/web/context/quick-create-context";

interface RecurringPaymentModalProps {
  employeeId?: string;
  data?: UpdateRecurringPaymentDto;

  onClose: () => void;
  onEdit: (data: UpdateRecurringPaymentDto) => void;
  onRegister: (data: CreateRecurringPaymentDto) => void;
}

interface SelectOption {
  id: string;
  name: string;
}

interface RecurringPaymentFormData {
  id?: string;
  name: string;
  dueDay?: number;
  employeeId?: string;
  adjustment?: BusinessDayAdjustment;
  dueDateType: RecurringPaymentDateType;
}

const dueDateTypeOptions: SelectOption[] = [
  {
    id: RecurringPaymentDateType.FIXED_DAY,
    name: i18n["Pt-Br"].ENUM_I18N.RecurringPaymentDateType.FIXED_DAY,
  },
  {
    id: RecurringPaymentDateType.FIFTH_BUSINESS_DAY,
    name: i18n["Pt-Br"].ENUM_I18N.RecurringPaymentDateType.FIFTH_BUSINESS_DAY,
  },
  {
    id: RecurringPaymentDateType.BIWEEKLY,
    name: i18n["Pt-Br"].ENUM_I18N.RecurringPaymentDateType.BIWEEKLY,
  },
  {
    id: RecurringPaymentDateType.THIRTEENTH_SALARY,
    name: i18n["Pt-Br"].ENUM_I18N.RecurringPaymentDateType.THIRTEENTH_SALARY,
  },
  {
    id: RecurringPaymentDateType.VACATION,
    name: i18n["Pt-Br"].ENUM_I18N.RecurringPaymentDateType.VACATION,
  },
];

const adjustmentOptions: SelectOption[] = [
  {
    id: BusinessDayAdjustment.PREVIOUS,
    name: i18n["Pt-Br"].Screen.UI.Forms.RecurringPayment.adjustmentPrevious,
  },
  {
    id: BusinessDayAdjustment.NEXT,
    name: i18n["Pt-Br"].Screen.UI.Forms.RecurringPayment.adjustmentNext,
  },
];

const initialFormData: RecurringPaymentFormData = {
  name: "",
  dueDateType: RecurringPaymentDateType.FIXED_DAY,
};
const RecurringPaymentKey = i18n["Pt-Br"].Screen.UI.Forms.RecurringPayment;
const GenericModalKey = i18n["Pt-Br"].Components.Modal.Generic;

export default function UpsertRecurringPaymentModal({
  data,
  employeeId,
  onEdit,
  onClose,
  onRegister,
}: RecurringPaymentModalProps): JSX.Element {
  const isEdit = Boolean(data?.id);
  const isEmployeeRecurringPayment = Boolean(
    employeeId || data?.employeeId,
  );

  const [isEmployee, setIsEmployee] = useState(
    isEmployeeRecurringPayment,
  );

  const [formData, setFormData] = useState<RecurringPaymentFormData>(() => ({
    ...initialFormData,
    id: data?.id,
    name: data?.name ?? "",
    dueDay: data?.dueDay ?? undefined,
    adjustment: data?.adjustment ?? undefined,
    employeeId: employeeId ?? data?.employeeId,
    dueDateType:
      data?.dueDateType ?? RecurringPaymentDateType.FIXED_DAY,
  }));

  const [formError, setFormError] = useState("");
  const [employeeLoadError, setEmployeeLoadError] = useState("");
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeeOptions, setEmployeeOptions] = useState<SelectOption[]>([]);

  const { employees } = useEmployees();

  const isFixedDay =
    formData.dueDateType === RecurringPaymentDateType.FIXED_DAY;

  const selectedEmployee = employeeOptions.find(
    (employee) => employee.id === formData.employeeId,
  );

  const selectedDueDateType = dueDateTypeOptions.find(
    (option) => option.id === formData.dueDateType,
  );

  const selectedAdjustment = adjustmentOptions.find(
    (option) => option.id === formData.adjustment,
  );

  const updateFormData = useCallback(
    (values: Partial<RecurringPaymentFormData>): void => {
      setFormData((current) => ({
        ...current,
        ...values,
      }));
    },
    [],
  );

  const handleGetEmployees = useCallback(async (): Promise<void> => {
    setLoadingEmployees(true);
    setEmployeeLoadError("");

    try {
      const options: SelectOption[] = employees.map((employee) => ({
        id: employee.id ?? "",
        name: employee.name,
      }));

      setEmployeeOptions(options);
    } catch {
      setEmployeeLoadError(
        RecurringPaymentKey.loadEmployeesError,
      );
    } finally {
      setLoadingEmployees(false);
    }
  }, [employees]);

  useEffect(() => {
    if (!isEmployee) {
      return;
    }

    void handleGetEmployees();
  }, [isEmployee, handleGetEmployees]);

  const handleEmployeeToggle = (
    event: ChangeEvent<HTMLInputElement>,
  ): void => {
    const checked = event.target.checked;

    setIsEmployee(checked);
    setFormError("");

    if (!checked) {
      updateFormData({
        employeeId: undefined,
      });
    }
  };

  const handleNameChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    updateFormData({
      name: event.target.value,
    });

    setFormError("");
  };

  const handleDueDayChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ): void => {
    const value = event.target.value;

    updateFormData({
      dueDay: value ? Number(value) : undefined,
    });

    setFormError("");
  };

  const handleDueDateTypeChange = (
    option?: SelectOption,
  ): void => {
    if (!option) {
      return;
    }

    updateFormData({
      dueDateType: option.id as RecurringPaymentDateType,
      dueDay: undefined,
      adjustment: undefined,
    });

    setFormError("");
  };

  const handleAdjustmentChange = (
    option?: SelectOption,
  ): void => {
    updateFormData({
      adjustment: option?.id as BusinessDayAdjustment | undefined,
    });
  };

  const handleEmployeeChange = (
    option?: SelectOption,
  ): void => {
    updateFormData({
      employeeId: option?.id,
    });

    setFormError("");
  };

  const employeeQuickCreateTarget: QuickCreateTarget = {
    entity: "employee",
    onCreated: (result) => {
      if (result.entity === "employee") {
        const option = {
          id: result.item.id,
          name: result.item.name,
        };
        setEmployeeOptions((current) => [
          ...current.filter(({ id }) => id !== option.id),
          option,
        ]);
        handleEmployeeChange(option);
      }
    },
  };

  const handleSubmit = (): void => {
    const name = formData.name.trim();

    if (!name) {
      setFormError(RecurringPaymentKey.nameRequired);
      return;
    }

    if (isEmployee && !formData.employeeId) {
      setFormError(RecurringPaymentKey.employeeRequired);
      return;
    }

    if (isFixedDay) {
      const dueDay = formData.dueDay;

      if (
        dueDay === undefined ||
        !Number.isInteger(dueDay) ||
        dueDay < 1 ||
        dueDay > 31
      ) {
        setFormError(RecurringPaymentKey.dueDayRequired);
        return;
      }
    }

    const payload: CreateRecurringPaymentDto = {
      name,
      dueDateType: formData.dueDateType,
    };

    if (isFixedDay && formData.dueDay !== undefined) {
      payload.dueDay = formData.dueDay;
    }

    if (isFixedDay && formData.adjustment !== undefined) {
      payload.adjustment = formData.adjustment;
    }

    if (isEmployee && formData.employeeId) {
      payload.employeeId = formData.employeeId;
    }

    if (isEdit && formData.id) {
      onEdit({
        id: formData.id,
        ...payload,
      });

      return;
    }

    onRegister(payload);
  };

  let title = RecurringPaymentKey.registerTitle;
  let submitLabel = GenericModalKey.confirm;
  let submitStatus = ButtonStatusEnum.CONFIRM;

  if (isEdit) {
    title = RecurringPaymentKey.updateTitle;
    submitLabel = GenericModalKey.update;
    submitStatus = ButtonStatusEnum.UPDATE;
  }

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold text-gray-800">
          {title}
        </h2>

        <p className="text-sm text-gray-500">
          {RecurringPaymentKey.description}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <Input
          className="w-full"
          inputType={InputType.Text}
          name={RecurringPaymentKey.name}
          value={formData.name}
          onChange={handleNameChange}
        />

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50">
          <input
            type="checkbox"
            checked={isEmployee}
            onChange={handleEmployeeToggle}
            disabled={isEmployeeRecurringPayment}
            className="mt-1 h-4 w-4 cursor-pointer accent-blue-600"
          />

          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-2 text-sm font-medium text-gray-800">
              <UsersIcon />
              {RecurringPaymentKey.employeeQuestion}
            </span>

            <span className="text-sm text-gray-500">
              {RecurringPaymentKey.employeeDescription}
            </span>
          </div>
        </label>

        {isEmployee && (
          <div className="flex flex-col gap-2">
            <ComboBox
              valueKey="id"
              labelKey="name"
              options={employeeOptions}
              selected={selectedEmployee}
              name={RecurringPaymentKey.selectEmployee}
              onSelectOption={handleEmployeeChange}
              quickCreateTarget={employeeQuickCreateTarget}
              disabled={isEmployeeRecurringPayment}
            />

            {loadingEmployees && (
              <p className="text-sm text-gray-500">
                {RecurringPaymentKey.loadingEmployees}
              </p>
            )}

            {employeeLoadError && (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-red-600">
                  {employeeLoadError}
                </p>

                <Button
                  text={i18n["Pt-Br"].Screen.UI.Retry}
                  onClick={handleGetEmployees}
                  status={ButtonStatusEnum.UPDATE}
                />
              </div>
            )}
          </div>
        )}

        <ComboBox
          valueKey="id"
          labelKey="name"
          options={dueDateTypeOptions}
          selected={selectedDueDateType}
          name={RecurringPaymentKey.dueDateRule}
          onSelectOption={handleDueDateTypeChange}
        />

        {isFixedDay && (
          <>
            <Input
              className="w-full"
              inputType={InputType.Number}
              name={RecurringPaymentKey.dueDay}
              value={formData.dueDay ?? ""}
              onChange={handleDueDayChange}
            />

            <ComboBox
              valueKey="id"
              labelKey="name"
              options={adjustmentOptions}
              selected={selectedAdjustment}
              name={RecurringPaymentKey.nonBusinessDay}
              onSelectOption={handleAdjustmentChange}
            />
          </>
        )}

        {formData.dueDateType ===
          RecurringPaymentDateType.FIFTH_BUSINESS_DAY && (
            <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
              <CalendarIcon />

              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-gray-800">
                  {RecurringPaymentKey.fifthBusinessDay}
                </p>

                <p className="text-sm text-gray-500">
                  {RecurringPaymentKey.fifthBusinessDayDescription}
                </p>
              </div>
            </div>
          )}

        {formError && (
          <p className="text-sm text-red-600">
            {formError}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <Button
          text={GenericModalKey.cancel}
          onClick={onClose}
          status={ButtonStatusEnum.CANCEL}
        />

        <Button
          className="px-4 py-2"
          onClick={handleSubmit}
          text={submitLabel}
          status={submitStatus}
        />
      </div>
    </div>
  );
}
