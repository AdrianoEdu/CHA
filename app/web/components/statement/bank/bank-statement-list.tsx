// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { JSX, memo } from "react";
import { List } from "../list/statement-list";
import { FinancialEntryListProps, StyleComponentProps } from "./type";
import { FinancialFlowType } from "@/app/web/constants/enum";
import { IncomeIcon } from "@/app/web/icons/in-icon";
import { ExpenseIcon } from "@/app/web/icons/out-icon";
import { i18n } from "@/app/web/constants/i18n";

let currentValueByMovement = 0;
const StatementKey = i18n["Pt-Br"].Screen.UI.Statement;

const GetIcon = ({ financialFlowType }: StyleComponentProps): JSX.Element => {
  if (financialFlowType === FinancialFlowType.IN) return <IncomeIcon />;

  return <ExpenseIcon />;
};

const getStatusValue = (
  financialFlowType: FinancialFlowType,
  value: string,
): string => {
  if (financialFlowType === FinancialFlowType.IN) return `+ R$ ${value}`;

  return `- R$ ${value}`;
};

const getCurrentValueByMovement = (
  financialFlowType: FinancialFlowType,
  value: number,
): string => {
  const currentFinancialEntryValue = currentValueByMovement;

  currentValueByMovement =
    financialFlowType === FinancialFlowType.IN
      ? currentFinancialEntryValue - value
      : currentFinancialEntryValue + value;

  return `R$ ${currentFinancialEntryValue.toFixed(2)}`;
};

const FinancialEntryComponent = ({
  data,
  balanceAccount,
  onSelect,
}: FinancialEntryListProps): JSX.Element => {
  currentValueByMovement = balanceAccount;

  return (
    <List title={StatementKey.title}>
      {data.map(
        ({ createdAt, financialCategory, value, id, title, description, customer }) => (
          <div
            key={id}
            onClick={onSelect}
            className=" flex items-center justify-between px-6 py-5 border-b hover:bg-slate-50 transition cursor-pointer"
          >
            <div className="flex gap-4 items-center">
              <div
                className={`h-12 w-12 rounded-full flex items-center justify-center ${
                  financialCategory?.financialFlowType === FinancialFlowType.IN
                    ? "bg-green-100"
                    : "bg-red-100"
                }`}
              >
                <GetIcon
                  financialFlowType={financialCategory?.financialFlowType}
                />
              </div>

              <div>
                <p className="font-semibold text-slate-800">{title}</p>

                <p className="text-sm text-slate-500">{description}</p>

                {customer?.name && (
                  <p className="text-sm text-slate-500 mt-1">
                    {StatementKey.customer} {customer.name}
                  </p>
                )}

                <p className="text-xs text-slate-400 mt-1">
                  {createdAt.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p
                className={`text-xl font-bold ${
                  financialCategory.financialFlowType === FinancialFlowType.IN
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {getStatusValue(
                  financialCategory.financialFlowType,
                  Math.abs(value).toFixed(2),
                )}
              </p>

              <p className="text-sm text-slate-500">
                {`${StatementKey.provisionalBalance} ${getCurrentValueByMovement(financialCategory.financialFlowType, value)}`}
              </p>
            </div>
          </div>
        ),
      )}
    </List>
  );
};

export const FinancialEntryList = memo(FinancialEntryComponent);
