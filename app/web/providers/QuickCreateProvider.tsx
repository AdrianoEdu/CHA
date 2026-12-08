"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiBriefcase,
  FiCreditCard,
  FiFileText,
  FiTag,
  FiUser,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import BankModal from "@/app/web/components/modal/upsert-bank/upsert-bank";
import UpsertCustomerModal from "@/app/web/components/modal/upsert-customer/usert-customer";
import UspertEmployeeModal from "@/app/web/components/modal/upsert-employee/upsert-employee";
import UpsertFinancialCategory from "@/app/web/components/modal/upsert-financial-category/upsert-financial-category";
import UpsertAccountModal from "@/app/web/components/modal/upsert-account/upsert-account";
import UpsertReceivedCheckModal from "@/app/web/components/modal/upsert-received-check/upsert-received-check";
import { i18n } from "@/app/web/constants/i18n";
import {
  QuickCreateContext,
  QuickCreateEntity,
  QuickCreateResult,
  QuickCreateTarget,
} from "@/app/web/context/quick-create-context";
import { bankService } from "@/app/web/services/bankService/bankService";
import { customerService } from "@/app/web/services/customerService/customerService";
import { employeeService } from "@/app/web/services/employeeService/employeeService";
import { financialCategoryService } from "@/app/web/services/financialCategoryService/financialCategoryService";
import { accountService } from "@/app/web/services/accountService/acountService";
import { receiveCheckService } from "@/app/web/services/receiveCheckService/receiveCheckService";
import type { CreateAccountDto } from "@/app/web/dto/account.dto";
import type { CreateCustomerDto } from "@/app/web/dto/customer.dto";
import type { CreateEmployeeDto } from "@/app/web/dto/employee.dto";
import type { CreateFinancialCategoryDto } from "@/app/web/dto/financial.dto";
import type { CreateReceivedCheckDTO } from "@/app/web/dto/receive-check.dto";
import type { GetBankDto } from "@/app/web/dto/bank.dto";
import { publishDataChange } from "@/app/web/utils/data-changes";

const QuickCreateKey = i18n["Pt-Br"].Screen.QuickCreate;
const quickCreateResource = {
  bank: "bank",
  customer: "customer",
  employee: "employee",
  "financial-category": "financial-category",
  "bank-account": "account",
  "received-check": "received-check",
} as const;

const quickCreateOptions: {
  entity: QuickCreateEntity;
  label: string;
  Icon: typeof FiUser;
}[] = [
  { entity: "bank", label: QuickCreateKey.entities.bank, Icon: FiBriefcase },
  { entity: "customer", label: QuickCreateKey.entities.customer, Icon: FiUsers },
  { entity: "employee", label: QuickCreateKey.entities.employee, Icon: FiUser },
  {
    entity: "financial-category",
    label: QuickCreateKey.entities.financialCategory,
    Icon: FiTag,
  },
  {
    entity: "bank-account",
    label: QuickCreateKey.entities.account,
    Icon: FiCreditCard,
  },
  {
    entity: "received-check",
    label: QuickCreateKey.entities.receivedCheck,
    Icon: FiFileText,
  },
];

export function QuickCreateProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedEntity, setSelectedEntity] =
    useState<QuickCreateEntity | null>(null);
  const activeTarget = useRef<QuickCreateTarget | null>(null);
  const targetAtOpen = useRef<QuickCreateTarget | null>(null);
  const isOpenRef = useRef(false);

  const closeQuickCreate = useCallback(() => {
    isOpenRef.current = false;
    targetAtOpen.current = null;
    setSelectedEntity(null);
    setIsOpen(false);
  }, []);

  const returnToQuickCreateOptions = useCallback(() => {
    setSelectedEntity(null);
  }, []);

  const setActiveTarget = useCallback((target: QuickCreateTarget | null) => {
    activeTarget.current = target;
  }, []);

  const openQuickCreate = useCallback(() => {
    if (isOpenRef.current) return;
    isOpenRef.current = true;
    targetAtOpen.current = activeTarget.current;
    setSelectedEntity(null);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "F7" || event.repeat) return;
      if (!window.location.pathname.startsWith("/web/view/home")) return;

      event.preventDefault();
      openQuickCreate();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openQuickCreate]);

  const handleCreated = useCallback(
    (result: QuickCreateResult) => {
      const target = targetAtOpen.current;

      if (target?.entity === result.entity) {
        try {
          target.onCreated(result);
        } catch (error) {
          console.error("Erro ao selecionar o cadastro criado:", error);
        }
      }

      publishDataChange(quickCreateResource[result.entity], "quick-create");
      if (result.entity === "received-check") {
        publishDataChange("cash-book", "quick-create");
      }
      toast.success(QuickCreateKey.created);
      closeQuickCreate();
    },
    [closeQuickCreate],
  );

  const handleError = useCallback((error: unknown) => {
    console.error("Erro no cadastro rápido:", error);
    toast.error(QuickCreateKey.createError);
  }, []);

  const createBank = useCallback(
    async (data: GetBankDto) => {
      try {
        const item = await bankService.create({
          name: data.name,
          agencies: data.agencies,
          createdAt: data.createdAt,
        });
        handleCreated({ entity: "bank", item });
      } catch (error) {
        handleError(error);
      }
    },
    [handleCreated, handleError],
  );

  const createCustomer = useCallback(
    async (data: CreateCustomerDto) => {
      try {
        const item = await customerService.create(data);
        handleCreated({ entity: "customer", item });
      } catch (error) {
        handleError(error);
      }
    },
    [handleCreated, handleError],
  );

  const createEmployee = useCallback(
    async (data: CreateEmployeeDto) => {
      try {
        const item = await employeeService.create(data);
        handleCreated({ entity: "employee", item });
      } catch (error) {
        handleError(error);
      }
    },
    [handleCreated, handleError],
  );

  const createFinancialCategory = useCallback(
    async (data: CreateFinancialCategoryDto) => {
      try {
        const item = await financialCategoryService.create(data);
        handleCreated({ entity: "financial-category", item });
      } catch (error) {
        handleError(error);
      }
    },
    [handleCreated, handleError],
  );

  const createAccount = useCallback(
    async (data: CreateAccountDto) => {
      try {
        const item = await accountService.create(data);
        handleCreated({ entity: "bank-account", item });
      } catch (error) {
        handleError(error);
      }
    },
    [handleCreated, handleError],
  );

  const createReceivedCheck = useCallback(
    async (data: CreateReceivedCheckDTO) => {
      try {
        const item = await receiveCheckService.create(data);
        handleCreated({ entity: "received-check", item });
      } catch (error) {
        handleError(error);
      }
    },
    [handleCreated, handleError],
  );

  const selectedLabel = quickCreateOptions.find(
    ({ entity }) => entity === selectedEntity,
  )?.label;

  return (
    <QuickCreateContext.Provider value={{ setActiveTarget }}>
      {children}
      {isOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <section
            aria-label={selectedLabel ?? QuickCreateKey.title}
            aria-modal="true"
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-5 shadow-2xl sm:p-7"
            role="dialog"
          >
            <header className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {selectedLabel ?? QuickCreateKey.title}
                </h2>
                {!selectedEntity && (
                  <p className="mt-1 text-sm text-gray-600">
                    {QuickCreateKey.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label={QuickCreateKey.close}
                onClick={closeQuickCreate}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              >
                <FiX aria-hidden="true" size={20} />
              </button>
            </header>

            {selectedEntity ? (
              <>
                <button
                  type="button"
                  onClick={() => setSelectedEntity(null)}
                  className="mb-4 text-sm font-medium text-sky-700 hover:underline"
                >
                  {QuickCreateKey.back}
                </button>
                {selectedEntity === "bank" && (
                  <BankModal
                    onClose={returnToQuickCreateOptions}
                    onSubmit={createBank}
                  />
                )}
                {selectedEntity === "customer" && (
                  <UpsertCustomerModal
                    onClose={returnToQuickCreateOptions}
                    onRegister={createCustomer}
                  />
                )}
                {selectedEntity === "employee" && (
                  <UspertEmployeeModal
                    onClose={returnToQuickCreateOptions}
                    onRegister={createEmployee}
                  />
                )}
                {selectedEntity === "financial-category" && (
                  <UpsertFinancialCategory
                    onClose={returnToQuickCreateOptions}
                    onRegister={createFinancialCategory}
                  />
                )}
                {selectedEntity === "bank-account" && (
                  <UpsertAccountModal
                    onClose={returnToQuickCreateOptions}
                    onRegister={createAccount}
                  />
                )}
                {selectedEntity === "received-check" && (
                  <UpsertReceivedCheckModal
                    onClose={returnToQuickCreateOptions}
                    onEdit={() => undefined}
                    onRegister={createReceivedCheck}
                  />
                )}
              </>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {quickCreateOptions.map(({ entity, label, Icon }) => (
                  <button
                    key={entity}
                    type="button"
                    onClick={() => setSelectedEntity(entity)}
                    className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-center font-medium text-gray-800 shadow-sm transition hover:border-sky-500 hover:bg-sky-50 hover:text-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <Icon aria-hidden="true" className="size-7" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </QuickCreateContext.Provider>
  );
}
