// Copyright (c) 2026-20-07
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { HeaderStatementProps } from "./type";
import { i18n } from "@/app/web/constants/i18n";

const StatementKey = i18n["Pt-Br"].Screen.UI.Statement;

export default function Header({
  headerTitle,
  balanceData,
  secondData,
  primaryData,
  buttonTitle,
  onClick,
}: HeaderStatementProps) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-xl mb-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{headerTitle}</h1>

          <p className="mt-1 text-sm text-slate-500">
            {StatementKey.description}
          </p>
        </div>

        {buttonTitle && (
          <button
            type="button"
            onClick={onClick}
            className="h-8 rounded-lg border-2 border-blue-default bg-off-white px-3 text-sm font-bold text-blue-default shadow transition-colors hover:bg-blue-default hover:text-off-white active:scale-95"
          >
            {buttonTitle}
          </button>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div>
          <span className="text-sm text-slate-400">
            {primaryData?.title ?? ""}
          </span>

          <p className="font-semibold">{primaryData?.description ?? ""}</p>
        </div>
        {secondData && (
          <div>
            <span className="text-sm text-slate-400">{secondData.title}</span>

            <p className="font-semibold">{secondData.description}</p>
          </div>
        )}
        <div
          className={`flex ${!primaryData && !secondData && "col-span-full w-full justify-end"
            }`}
        >
          <div>
            <span className="text-sm text-slate-400">{StatementKey.currentBalance}</span>

            <p
              className={`text-3xl font-bold ${balanceData < 0 ? "text-red-600" : "text-green-600"
                }`}
            >
              {`R$ ${balanceData.toFixed(2)}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
