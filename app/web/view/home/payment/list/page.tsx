// Copyright (c) 2026-10-15
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import Button, { ButtonStatusEnum } from "@/app/web/components/button/button";
import UpsertPaymentModal from "@/app/web/components/modal/upsert-payment/upsert-payment";
import Table, { TableColumn } from "@/app/web/components/table/table";
import {
  CreatePaymentDto,
  GetPaymentDto,
  UpdatePaymentDto,
} from "@/app/web/dto/payment";
import { DeleteIcon } from "@/app/web/icons";
import EditIcon from "@/app/web/icons/edit-icon";
import { useModal } from "@/app/web/providers/ModalProvider";
import { paymentService } from "@/app/web/services/paymentService/paymentService";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { i18n } from "@/app/web/constants/i18n";

let oldPayment: GetPaymentDto[] = [];

let countPayment = 0;
const takePayment = 20;
const PaymentKey = i18n["Pt-Br"].Screen.Payments;

type GetColumnsProps = {
  handleRemove: (id: string) => void;
  handleEdit: (row: GetPaymentDto) => void;
};

const getColumns = ({
  handleEdit,
  handleRemove,
}: GetColumnsProps): TableColumn<GetPaymentDto>[] => [
    { label: PaymentKey.columns.createdAt, accessor: "createdAt" },
    { label: PaymentKey.columns.name, accessor: "name" },
    { label: PaymentKey.columns.dueDate, accessor: "dueDate" },
    { label: PaymentKey.columns.amount, accessor: "amount" },
    { label: PaymentKey.columns.paidAt, accessor: "paidAt" },
    {
      label: PaymentKey.columns.recipient,
      render(row) {
        if (row.employee) return row.employee.name;
        if (row.customer) return row.customer.name;
        return row.recipientName ?? "";
      },
    },
    {
      label: PaymentKey.columns.status,
      render(row) {
        const isPaid = Boolean(row.paidAt);
        const dueDateTime = new Date(row.dueDate).getTime();
        const isOverdue =
          !isPaid &&
          Number.isFinite(dueDateTime) &&
          Date.now() > dueDateTime;

        const colorStatus = isPaid
          ? "bg-green-100 text-green-800"
          : isOverdue
            ? "bg-red-100 text-red-800"
            : "bg-blue-100 text-blue-800";

        const textStatus = isPaid
          ? PaymentKey.status.paid
          : isOverdue
            ? PaymentKey.status.overdue
            : PaymentKey.status.onTime;

        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${colorStatus}`}
          >
            {textStatus}
          </span>
        );
      },
    },
    {
      label: PaymentKey.columns.actions,
      isAction: true,
      render: (row) => {
        return (
          <div className="flex gap-2 justify-center">
            <Button
              icon={<EditIcon />}
              status={ButtonStatusEnum.UPDATE}
              onClick={(e) => {
                (e.stopPropagation(), handleEdit(row));
              }}
            />
            <Button
              onClick={(e) => {
                e.stopPropagation();
                handleRemove(row.id);
              }}
              icon={<DeleteIcon />}
              status={ButtonStatusEnum.CANCEL}
            />
          </div>
        );
      },
    },
  ];

export default function PaymentList() {
  const [filter, setFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentList, setPaymentList] = useState<GetPaymentDto[]>();

  const { closeModal, openModal } = useModal();

  useEffect(() => {
    if (filter) {
      handleFilterPayment(currentPage);
      return;
    }

    handleGetAllPayment(currentPage);
  }, [filter, currentPage]);

  const currentCountPayment = useMemo(() => {
    return countPayment;
  }, [countPayment]);

  const monthFilterOptions = useMemo(() => {
    const options = [{ label: PaymentKey.selectMonth, value: "" }];
    const year = new Date().getFullYear();

    for (let month = 0; month < 12; month++) {
      const date = new Date(year, month, 1);

      options.push({
        label: date.toLocaleDateString("pt-BR", {
          month: "long",
        }),
        value: `${year}-${String(month + 1).padStart(2, "0")}`,
      });
    }

    return options;
  }, []);

  const handleOpenModal = (item?: GetPaymentDto): void => {
    const data = item
      ? {
        id: item.id ?? "",
        amount: item.amount,
        name: item.name ?? "",
        dueDate: new Date(item.dueDate),
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        paidAt: item.paidAt ? new Date(item.paidAt) : undefined,
        employeeId: item.employee?.id ?? undefined,
        customerId: item.customer?.id ?? undefined,
        financialCategoryId: item.financialCategory.id,
        recurringPaymentId: item.recurringPayment?.id ?? undefined,
      }
      : undefined;

    openModal(
      <UpsertPaymentModal
        data={data}
        onClose={closeModal}
        onEdit={handleOnUpdate}
        onRegister={handleOnRegister}
      />,
    );
  };

  const handleOnRegister = async (data: CreatePaymentDto): Promise<void> => {
    try {
      await paymentService.create(data);
      await resetPagination();
      toast.success(PaymentKey.messages.createSuccess);
    } catch (err) {
      toast.error(PaymentKey.messages.createError);
    }
  };

  const handleOnUpdate = async (data: UpdatePaymentDto): Promise<void> => {
    try {
      await paymentService.update(data);
      await resetPagination();
      toast.success(PaymentKey.messages.updateSuccess);
    } catch (err) {
      toast.error(PaymentKey.messages.updateError);
    }
  };

  const handleOnRemove = async (id: string): Promise<void> => {
    try {
      await paymentService.remove(id);

      toast.success(PaymentKey.messages.removeSuccess);

      resetPagination();
    } catch (err) {
      toast.error(PaymentKey.messages.removeError);
    }
  };

  const resetPagination = async (): Promise<void> => {
    closeModal();
    setCurrentPage(1);
    await handleGetAllPayment(1);
  };

  const handleFilterPayment = async (currentPage: number) => {
    const currentSkip = (currentPage - 1) * takePayment;
    const [year, month] = filter.split("-").map(Number);

    if (!year || !month) {
      await handleGetAllPayment(currentPage);
      return;
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const { count, payment } = await paymentService.findAll({
      skip: currentSkip,
      take: takePayment,
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      orderBy: {
        dueDate: "asc",
      },
    });

    countPayment = count;
    setPaymentList(payment);
  };

  const handleGetAllPayment = async (currentPage: number): Promise<void> => {
    const currentSkip = (currentPage - 1) * takePayment;
    const now = new Date();

    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const { count, payment } = await paymentService.findAll({
      skip: currentSkip,
      take: takePayment,
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      orderBy: { name: "asc" },
    });

    countPayment = count;
    setPaymentList(payment);
    oldPayment = payment;
  };

  return (
    <div>
      <Table
        enableFilter
        filterType="select"
        filterOptions={monthFilterOptions}
        rows={paymentList}
        take={takePayment}
        currentPage={currentPage}
        title={PaymentKey.title}
        onPageChange={setCurrentPage}
        onActionClicked={() => handleOpenModal()}
        countRows={currentCountPayment}
        onFilterChange={(value) => {
          setCurrentPage(1);
          setFilter(value);
        }}
        columns={getColumns({
          handleEdit: handleOpenModal,
          handleRemove: handleOnRemove,
        })}
      />
    </div>
  );
}
