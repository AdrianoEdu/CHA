// Copyright (c) 2026-03-02
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { UserRole } from "@/app/generated/prisma";
import Button from "@/app/web/components/button/button";
import RemoveModal from "@/app/web/components/modal/remove-employee/remove-employee";
import UpdateStatusEntityModal from "@/app/web/components/modal/update-status-entity/update-status-entity";
import UspertEmployeeModal from "@/app/web/components/modal/upsert-employee/upsert-employee";
import Table, { TableColumn } from "@/app/web/components/table/table";
import { EmployeePositionEnum, EntityProp } from "@/app/web/constants/enum";
import { i18n } from "@/app/web/constants/i18n";
import { UpdateAccountDto } from "@/app/web/dto/account.dto";
import {
  CreateEmployeeDto,
  EmployeeDto,
  EmployeeWhere,
} from "@/app/web/dto/employee.dto";
import { DeleteIcon, EnableIcon } from "@/app/web/icons";
import DisableIcon from "@/app/web/icons/disable-icon";
import EditIcon from "@/app/web/icons/edit-icon";
import { useAuth } from "@/app/web/providers/AuthProvider";
import { useModal } from "@/app/web/providers/ModalProvider";
import { employeeService } from "@/app/web/services/employeeService/employeeService";
import { GetEmployeePosition } from "@/app/web/utils/employee/employee";
import { handleGenericFilter } from "@/app/web/utils/filters";
import { useRefreshOnDataChange } from "@/app/web/utils/data-changes";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

const { UpsertEmployee, DeactiveEntity, RemoveEmployee } = i18n["Pt-Br"].Components.Modal;
const EmployeeScreenKey = i18n["Pt-Br"].Screen.EmployeeScreen;

let countEmployee = 0;
let oldEmployeeList: EmployeeDto[] = [];

const { successActive, successDeactive, activateTitle, deactivateTitle } =
  DeactiveEntity.employee;

const takeEmployee = 20;

export default function EmployeeScreen() {
  const [filter, setFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [employeeList, setEmployeeList] = useState<EmployeeDto[]>([]);

  const { user } = useAuth();
  const router = useRouter();
  const { openModal, closeModal } = useModal();

  const isAdmin = user?.role === UserRole.ADMIN;

  useEffect(() => {
    if (filter) {
      handleFilterEmployeeName(currentPage);
      return;
    }

    handleFindEmployees(currentPage);
  }, [currentPage, filter]);

  const currentCountEmployee = useMemo(() => {
    return countEmployee;
  }, [countEmployee]);

  const handleNavigateEmployeeAdvancedScreen = (row: EmployeeDto) => {
    router.push(`/web/view/home/employee/advanced/${row.id}/${row.name}/${row.salary}`);
  };

  const handleRegisterEmployee = async (
    data: CreateEmployeeDto,
  ): Promise<void> => {
    try {
      await employeeService.create({ ...data });
      toast.success(UpsertEmployee.successRegisterEmployee);
      handleFindEmployees(currentPage);
      closeModal();
    } catch (error) {
      toast.error(`${EmployeeScreenKey.registerError} ${error}`);
    }
  };

  const handleUpdateEmployee = async (
    data: UpdateAccountDto,
  ): Promise<void> => {
    try {
      await employeeService.patch(data);
      handleFindEmployees(currentPage);
      toast.success(UpsertEmployee.successUpdateEmployee);
      closeModal();
    } catch (error) {
      toast.error(EmployeeScreenKey.updateError);
    }
  };

  const handleUpdateStatusEmployee = async (
    status?: boolean,
    employeeId?: string,
  ): Promise<void> => {
    employeeService.patch({ isActive: !status, id: employeeId }).then(() => {
      toast.success(status ? successDeactive : successActive);
      handleFindEmployees(currentPage);
      closeModal();
    });
  };

  const handleRemoverEmployee = async (id?: string): Promise<void> => {
    employeeService.delete(id ?? "").then(() => {
      toast.success(RemoveEmployee.successRemoveEmployee);
      handleFindEmployees(currentPage);
      closeModal();
    });
  };

  const handleUpsertEmployeeModal = (
    data?: EmployeeDto,
    e?: React.MouseEvent,
  ): void => {
    if (e) e.stopPropagation();

    const currentData = data
      ? {
        id: data?.id ?? "",
        name: data?.name ?? "",
        document: data?.document ?? "",
        dateOfBirth: data?.dateOfBirth,
        isActive: data?.isActive ?? false,
        employeePositionId: data?.employeePosition
          .position as EmployeePositionEnum,
      }
      : undefined;

    openModal(
      <UspertEmployeeModal
        data={currentData}
        onClose={closeModal}
        onUpdate={handleUpdateEmployee}
        onRegister={handleRegisterEmployee}
      />,
      !data ? UpsertEmployee.registerTitle : UpsertEmployee.updateTitle,
    );
  };

  const handleOpenRemoveEmployeeModal = (
    e: React.MouseEvent,
    employeeId?: string,
  ): void => {
    e.stopPropagation();

    const remove = (): void => {
      handleRemoverEmployee(employeeId);
    };

    openModal(
      <RemoveModal onClose={closeModal} onConfirm={remove} />,
      RemoveEmployee.title,
    );
  };

  const handleOpenStatusEmployeeModal = (
    e: React.MouseEvent,
    status?: boolean,
    employeeId?: string,
  ): void => {
    e.stopPropagation();
    openModal(
      <UpdateStatusEntityModal
        isActive={status}
        onCancel={closeModal}
        entity={EntityProp.Employee}
        onConfirm={() => handleUpdateStatusEmployee(status, employeeId)}
      />,
      status ? deactivateTitle : activateTitle,
    );
  };

  const handleFindEmployees = async (page: number): Promise<void> => {
    const currentSkip = (page - 1) * takeEmployee;

    const { count, employee } = await employeeService.findAll({
      all: true,
      skip: currentSkip,
      take: takeEmployee,
      orderBy: { createdAt: "desc" },
    });

    countEmployee = count;
    setEmployeeList(employee);
    oldEmployeeList = employee;
  };

  const handleFilterEmployeeName = async (page: number) => {
    const currentSkip = (page - 1) * takeEmployee;

    await handleGenericFilter({
      filter,
      setList: setEmployeeList,
      originalList: oldEmployeeList,
      fetchFromApi: async (value) => {
        const normalizeSearch = (text: string): string =>
          text
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("pt-BR")
            .replace(/_/g, " ");
        const normalizedValue = normalizeSearch(value);
        const matchingPositions = Object.values(EmployeePositionEnum).filter(
          (position) =>
            normalizeSearch(position).includes(normalizedValue) ||
            normalizeSearch(GetEmployeePosition[position]).includes(
              normalizedValue,
            ),
        );
        const searchConditions: NonNullable<EmployeeWhere["OR"]> =
          matchingPositions.map((position) => ({
            employeePosition: { position },
          }));

        const { count, employee } = await employeeService.findAll({
          all: true,
          skip: currentSkip,
          take: takeEmployee,
          search: value,
          where: searchConditions.length ? { OR: searchConditions } : undefined,
          orderBy: { createdAt: "desc" },
        });

        countEmployee = count;

        return { count, data: employee };
      },
    });
  };

  const handleSetFilterEmployeeName = (name: string) => {
    setCurrentPage(1);
    setFilter(name.trim());
  };

  useRefreshOnDataChange(
    "employee",
    async () => {
      if (filter) {
        await handleFilterEmployeeName(currentPage);
      } else {
        await handleFindEmployees(currentPage);
      }
    },
    "quick-create",
  );

  const getColumns = (): TableColumn<EmployeeDto>[] => {
    const columns: TableColumn<EmployeeDto>[] = [
      { label: EmployeeScreenKey.columns.hireDate, accessor: "createdAt" },
      { label: EmployeeScreenKey.columns.name, accessor: "name" },
      { label: EmployeeScreenKey.columns.document, accessor: "document" },
      { label: EmployeeScreenKey.columns.birthDate, accessor: "dateOfBirth" },
      {
        label: EmployeeScreenKey.columns.active,
        render: (row) =>
          row.isActive
            ? i18n["Pt-Br"].Screen.UI.YesNo.yes
            : i18n["Pt-Br"].Screen.UI.YesNo.no,
      },
      {
        label: "Cargo",
        render: (row) => GetEmployeePosition[row.employeePosition.position],
      },
    ];

    if (isAdmin)
      columns.push({
        label: EmployeeScreenKey.columns.actions,
        isAction: true,
        render: (row) => {
          return (
            <div className="flex gap-2 justify-center">
              <Button
                icon={<EditIcon />}
                className="bg-green-500"
                onClick={(e) => handleUpsertEmployeeModal(row, e)}
              />

              {row.isActive ? (
                <Button
                  className="bg-red-500"
                  icon={<DisableIcon />}
                  onClick={(e) =>
                    handleOpenStatusEmployeeModal(e, row.isActive, row.id)
                  }
                />
              ) : (
                <Button
                  className="bg-green-500"
                  icon={<EnableIcon />}
                  onClick={(e) =>
                    handleOpenStatusEmployeeModal(e, row.isActive, row.id)
                  }
                />
              )}

              <Button
                className="bg-red-500"
                icon={<DeleteIcon />}
                onClick={(e) => handleOpenRemoveEmployeeModal(e, row.id)}
              />
            </div>
          );
        },
      });

    return columns;
  };

  return (
    <div>
      <Table
        enableFilter
        rows={employeeList}
        take={takeEmployee}
        title={EmployeeScreenKey.title}
        columns={getColumns()}
        currentPage={currentPage}
        countRows={currentCountEmployee}
        onFilterChange={handleSetFilterEmployeeName}
        onPageChange={(page) => setCurrentPage(page)}
        onRowClick={handleNavigateEmployeeAdvancedScreen}
        onActionClicked={() => handleUpsertEmployeeModal()}
      />
    </div>
  );
}
