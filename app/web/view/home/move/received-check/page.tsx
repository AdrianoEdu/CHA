// Copyright (c) 2026-04-07
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import Button, { ButtonStatusEnum } from "@/app/web/components/button/button";
import UpsertReceivedCheckModal from "@/app/web/components/modal/upsert-received-check/upsert-received-check";
import Table, { TableColumn } from "@/app/web/components/table/table";
import { ReceivedCheckStatus } from "@/app/web/constants/enum";
import { i18n } from "@/app/web/constants/i18n";
import {
  CreateReceivedCheckDTO,
  ReceivedCheckDTO,
  ReceivedCheckWhere,
  UpdateReceivedCheckDTO,
} from "@/app/web/dto/receive-check.dto";
import { DeleteIcon } from "@/app/web/icons";
import EditIcon from "@/app/web/icons/edit-icon";
import { useModal } from "@/app/web/providers/ModalProvider";
import { receiveCheckService } from "@/app/web/services/receiveCheckService/receiveCheckService";
import { handleGenericFilter } from "@/app/web/utils/filters";
import { useRefreshOnDataChange } from "@/app/web/utils/data-changes";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

let oldReceiveChecks: ReceivedCheckDTO[] = [];

let countReceivedCheck = 0;
const takeReceivedCheck = 20;
const ReceivedChecksKey = i18n["Pt-Br"].Screen.ReceivedChecks;

type GetColumnsProps = {
  handleRemove: (id: string) => void;
  handleEdit: (row: ReceivedCheckDTO) => void;
};

const getColumns = ({
  handleEdit,
  handleRemove,
}: GetColumnsProps): TableColumn<ReceivedCheckDTO>[] => [
    { label: ReceivedChecksKey.columns.createdAt, accessor: "createdAt" },
    { label: ReceivedChecksKey.columns.customer, accessor: "customer.name" },
    { label: ReceivedChecksKey.columns.bank, accessor: "bank.name" },
    {
      label: ReceivedChecksKey.columns.agency,
      accessor: "agency",
      render(row) {
        return row.agency;
      },
    },
    { label: ReceivedChecksKey.columns.check, accessor: "checkNumber" },
    { label: ReceivedChecksKey.columns.goodFor, accessor: "goodForAt" },
    {
      label: ReceivedChecksKey.columns.amount,
      accessor: "amount",
      render: (row) => `R$ ${row.amount?.toFixed(2) ?? 0}`,
    },
    {
      label: ReceivedChecksKey.columns.status,
      accessor: "status",
      render: (row) => {
        const statusMap: Record<ReceivedCheckStatus, string> = {
          RECEIVED: ReceivedChecksKey.status.RECEIVED,
          FINALIZED: ReceivedChecksKey.status.FINALIZED,
          CANCELLED: ReceivedChecksKey.status.CANCELLED,
        };

        const colorMap: Record<ReceivedCheckStatus, string> = {
          RECEIVED: "bg-green-100 text-green-800",
          FINALIZED: "bg-blue-100 text-blue-800",
          CANCELLED: "bg-red-100 text-red-800",
        };

        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-semibold ${colorMap[row.status] || "bg-gray-100 text-gray-800"
              }`}
          >
            {statusMap[row.status] || row.status}
          </span>
        );
      },
    },
    {
      label: ReceivedChecksKey.columns.actions,
      isAction: true,
      render: (row) => {
        return (
          <div className="flex gap-2 justify-center">
            {row.status !== ReceivedCheckStatus.CANCELLED && (
              <Button
                icon={<EditIcon />}
                status={ButtonStatusEnum.UPDATE}
                onClick={(e) => {
                  (e.stopPropagation(), handleEdit(row));
                }}
              />
            )}
            {row.status !== ReceivedCheckStatus.CANCELLED &&
              row.status !== ReceivedCheckStatus.FINALIZED && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove(row.id);
                  }}
                  icon={<DeleteIcon />}
                  status={ButtonStatusEnum.CANCEL}
                />
              )}{" "}
          </div>
        );
      },
    },
  ];

export default function ReceiveCheck() {
  const [filter, setFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [receivedCheckList, setReceivedCheckList] =
    useState<ReceivedCheckDTO[]>();

  const { closeModal, openModal } = useModal();

  useEffect(() => {
    if (filter) {
      handleFilterReceivedCheck(currentPage);
      return;
    }

    handleGetAllReceivedChecks(currentPage);
  }, [filter, currentPage]);

  const currentCountReceivedChecks = useMemo(() => {
    return countReceivedCheck;
  }, [countReceivedCheck]);

  const handleOpenModal = (item?: ReceivedCheckDTO): void => {
    const data = item
      ? {
        id: item.id ?? "",
        notes: item.notes,
        agency: item.agency,
        paidAt: item.paidAt,
        status: item.status,
        bankId: item.bank?.id,
        amount: item.amount ?? 0,
        goodForAt: item.goodForAt,
        customerId: item.customer?.id,
        checkNumber: item.checkNumber,
      }
      : undefined;

    openModal(
      <UpsertReceivedCheckModal
        data={data}
        onClose={closeModal}
        onEdit={handleOnUpdate}
        onRegister={handleOnRegister}
      />,
    );
  };

  const handleOnRegister = async (
    data: CreateReceivedCheckDTO,
  ): Promise<void> => {
    try {
      await receiveCheckService.create(data);
      toast.success(ReceivedChecksKey.messages.createSuccess);
    } catch (err) {
      toast.error(ReceivedChecksKey.messages.createError);
    } finally {
      await resetPagination();
    }
  };

  const handleOnUpdate = async (
    data: UpdateReceivedCheckDTO,
  ): Promise<void> => {
    try {
      await receiveCheckService.update(data);
      await resetPagination();
      toast.success(ReceivedChecksKey.messages.updateSuccess);
    } catch (err) {
      toast.error(ReceivedChecksKey.messages.updateError);
    }
  };

  const handleOnRemove = async (id: string): Promise<void> => {
    try {
      await receiveCheckService.remove(id);
      toast.success(ReceivedChecksKey.messages.removeSuccess);
    } catch (err) {
      toast.error(ReceivedChecksKey.messages.removeError);
    } finally {
      await resetPagination();
    }
  };

  const resetPagination = async (): Promise<void> => {
    closeModal();
    setCurrentPage(1);
    await handleGetAllReceivedChecks(1);
  };

  const handleFilterReceivedCheck = async (currentPage: number) => {
    const currentSkip = (currentPage - 1) * takeReceivedCheck;

    await handleGenericFilter({
      filter,
      setList: setReceivedCheckList,
      originalList: oldReceiveChecks,
      fetchFromApi: async (value) => {
        const checkNumber = Number(value);
        const where: ReceivedCheckWhere | undefined =
          /^\d+$/.test(value) && Number.isSafeInteger(checkNumber)
            ? { OR: [{ checkNumber }] }
            : undefined;

        const { count, receivedChecks } = await receiveCheckService.findAll({
          skip: currentSkip,
          search: value,
          where,
          take: takeReceivedCheck,
        });

        countReceivedCheck = count;

        return { count, data: receivedChecks };
      },
    });
  };

  const handleFilterReceivedCheckTable = (dataFilter: string): void => {
    setCurrentPage(1);
    setFilter(dataFilter.trim());
  };

  const handleGetAllReceivedChecks = async (
    currentPage: number,
  ): Promise<void> => {
    const currentSkip = (currentPage - 1) * takeReceivedCheck;

    const { count, receivedChecks } = await receiveCheckService.findAll({
      all: true,
      skip: currentSkip,
      take: takeReceivedCheck,
      orderBy: { createdAt: "desc" },
    });

    countReceivedCheck = count;
    setReceivedCheckList(receivedChecks);
    oldReceiveChecks = receivedChecks;
  }

  useRefreshOnDataChange(
    "received-check",
    async () => {
      if (filter) {
        await handleFilterReceivedCheck(currentPage);
      } else {
        await handleGetAllReceivedChecks(currentPage);
      }
    },
    "quick-create",
  );

  return (
    <div>
      <Table
        enableFilter
        rows={receivedCheckList}
        take={takeReceivedCheck}
        currentPage={currentPage}
        title={ReceivedChecksKey.title}
        onPageChange={setCurrentPage}
        onActionClicked={() => handleOpenModal()}
        countRows={currentCountReceivedChecks}
        onFilterChange={handleFilterReceivedCheckTable}
        columns={getColumns({
          handleEdit: handleOpenModal,
          handleRemove: handleOnRemove,
        })}
      />
    </div>
  );
}
