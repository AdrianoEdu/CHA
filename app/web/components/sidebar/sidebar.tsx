// Copyright (c) 2026-10-09
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "../../providers/AuthProvider";
import SideBarAction from "../sidebarAction/sidebarAction";
import { SettingsIcon } from "../../icons";
import { i18n } from "@/app/web/constants/i18n";
import { FiBarChart2 } from "react-icons/fi";

const SidebarKey = i18n["Pt-Br"].Screen.UI.Sidebar;

type MenuKey =
  | "bank"
  | "financial"
  | "employee"
  | "customer"
  | "report"
  | "move"
  | "payment";

export default function SideBar() {
  const { user, logout } = useAuth();

  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);

  const fullName =
    user?.name && user?.lastName
      ? `${user.name} ${user.lastName}`
      : i18n["Pt-Br"].Screen.UI.Loading;

  const toggleMenu = (menu: MenuKey) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  return (
    <aside className="flex h-full min-h-0 flex-col bg-gray-900 text-gray-300">
      <div className="flex flex-col gap-3 text-center py-6 px-6 border-b border-gray-800">
        <span className="text-lg font-bold text-white">
          Contabilidade H. Alvarenga LTDA
        </span>

        <span className="text-sm text-gray-400">{SidebarKey.welcome} {fullName}</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
        <Link
          href="/web/view/home/dashboard"
          className="flex items-center gap-3 rounded-lg bg-blue-700 px-4 py-3 font-medium text-white transition hover:bg-blue-600"
        >
          <FiBarChart2 aria-hidden="true" className="size-5 shrink-0" />
          {SidebarKey.dashboard}
        </Link>

        <SideBarAction
          title={SidebarKey.bank}
          isOpen={openMenu === "bank"}
          onToggle={() => toggleMenu("bank")}
        >
          <Link
            href="/web/view/home/bank/register"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.bankRegistration}
          </Link>

          <Link
            href="/web/view/home/bank/accounts"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.bankAccounts}
          </Link>
        </SideBarAction>

        <SideBarAction
          title={SidebarKey.incomeExpense}
          isOpen={openMenu === "financial"}
          onToggle={() => toggleMenu("financial")}
        >
          <Link
            href="/web/view/home/financial"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.register}
          </Link>
        </SideBarAction>

        <SideBarAction
          title={SidebarKey.customers}
          isOpen={openMenu === "customer"}
          onToggle={() => toggleMenu("customer")}
        >
          <Link
            href="/web/view/home/customer"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.list}
          </Link>

          <Link
            href="/web/view/home/customer/register"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.registration}
          </Link>
        </SideBarAction>

        <SideBarAction
          title={SidebarKey.employees}
          isOpen={openMenu === "employee"}
          onToggle={() => toggleMenu("employee")}
        >
          <Link
            href="/web/view/home/employee"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.list}
          </Link>

          <Link
            href="/web/view/home/employee/register"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {i18n["Pt-Br"].Components.Modal.Generic.register}
          </Link>
        </SideBarAction>

        <SideBarAction
          title={SidebarKey.movements}
          isOpen={openMenu === "move"}
          onToggle={() => toggleMenu("move")}
        >
          <Link
            href="/web/view/home/move/cash-book"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.cashBook}
          </Link>

          <Link
            href="/web/view/home/move/received-check"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.receivedChecks}
          </Link>
        </SideBarAction>

        <SideBarAction
          title={SidebarKey.payments}
          isOpen={openMenu === "payment"}
          onToggle={() => toggleMenu("payment")}
        >
          <Link
            href="/web/view/home/payment/list"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.list}
          </Link>

          <Link
            href="/web/view/home/payment/recurring-payment"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.scheduledPayments}
          </Link>
        </SideBarAction>

        <SideBarAction
          title={SidebarKey.reports}
          isOpen={openMenu === "report"}
          onToggle={() => toggleMenu("report")}
        >
          <Link
            href="/web/view/home/report/bank-statement"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.bankStatement}
          </Link>

          <Link
            href="/web/view/home/report/cash-book"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.cashBook}
          </Link>

          <Link
            href="/web/view/home/report/received-check"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.receivedChecks}
          </Link>

          <Link
            href="/web/view/home/report/employee"
            className="px-8 py-3 hover:bg-gray-700 transition"
          >
            {SidebarKey.employee}
          </Link>
        </SideBarAction>
      </nav>

      <div className="p-4 border-t border-gray-800 space-y-2">
        <Link
          href="/web/view/home/settings"
          className="flex items-center gap-3 w-full px-3 py-3 rounded-lg border border-gray-700 hover:bg-gray-800 transition text-white"
        >
          <SettingsIcon className="h-5 w-5 shrink-0" />

          <div className="flex flex-col">
            <span className="font-medium">{SidebarKey.settings}</span>
            <span className="text-xs text-gray-400">
              {SidebarKey.settingsDescription}
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={logout}
          className="w-full px-3 py-3 bg-red-600 rounded-lg hover:bg-red-500 transition text-white font-medium"
        >
          {SidebarKey.logout}
        </button>
      </div>
    </aside>
  );
}
