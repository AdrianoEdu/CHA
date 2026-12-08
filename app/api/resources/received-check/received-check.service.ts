// Copyright (c) 2026-04-07
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import {
  AccountType,
  FinancialFlowType,
  Prisma,
  ReceivedCheck,
  ReceivedCheckStatus,
} from "@/app/generated/prisma";
import { databaseService } from "../../providers/database/DatabaseService";
import { HttpException } from "../../error/HttpException";
import { isValidCheckNumber } from "@/app/web/constants/regex";
import {
  CreateReceivedCheckDTO,
  ReceivedCheckDTO,
  ReceivedCheckParams,
  RemoveReceivedCheckDto,
  UpdateReceivedCheckDTO,
} from "../../dto/ReceivedCheck/ReceivedCheck";
import { ReceivedCheckWithRelations } from "./types";

class ReceivedCheckService {
  private databaseService = databaseService;

  async create(data: CreateReceivedCheckDTO): Promise<ReceivedCheck> {
    if (!isValidCheckNumber(data.checkNumber)) {
      throw new HttpException(
        "O número do cheque deve conter de 1 a 13 dígitos.",
        400,
      );
    }

    return this.databaseService.$transaction(async (transaction) => {
      const receivedCheck = await transaction.receivedCheck.create({
        data: {
          notes: data.notes,
          agency: data.agency,
          bankId: data.bankId,
          amount: data.amount,
          goodForAt: data.goodForAt,
          customerId: data.customerId,
          checkNumber: data.checkNumber,
        },
      });

      const account = await transaction.account.findFirst({
        where: {
          accountType: AccountType.CASHBOOK,
        },
      });

      if (!account) {
        throw new HttpException("Conta do caixa não encontrada.", 404);
      }

      const financialCategory =
        await transaction.financialCategory.findFirst({
          where: {
            name: "Recebimento de cheque de terceiro",
            accountType: AccountType.CASHBOOK,
            financialFlowType: FinancialFlowType.IN,
          },
        });

      if (!financialCategory) {
        throw new HttpException("Categoria financeira não encontrada.", 404);
      }

      await transaction.cashBook.create({
        data: {
          accountId: account.id,
          value: receivedCheck.amount,
          customerId: receivedCheck.customerId,
          financialCategoryId: financialCategory.id,
          receivedCheckId: receivedCheck.id,
          title: `Cheque recebido nº ${receivedCheck.checkNumber}`,
          description: `Cheque recebido da agência ${receivedCheck.agency}`,
        },
      });

      await transaction.account.update({
        where: { id: account.id },
        data: {
          balance: {
            increment: Number(receivedCheck.amount),
          },
        },
      });

      return receivedCheck;
    });
  }

  async update(data: UpdateReceivedCheckDTO): Promise<void> {
    if (
      data.checkNumber !== undefined &&
      !isValidCheckNumber(data.checkNumber)
    ) {
      throw new HttpException(
        "O número do cheque deve conter de 1 a 13 dígitos.",
        400,
      );
    }

    await this.databaseService.$transaction(async (transaction) => {
      const result = await transaction.receivedCheck.findFirst({
        where: { id: data.id },
        include: {
          cashBook: {
            include: {
              account: true,
              financialCategory: true,
            },
          },
        },
      });

      if (!result) {
        throw new HttpException("Cheque não encontrado.", 404);
      }

      if (result.status === ReceivedCheckStatus.FINALIZED) {
        throw new HttpException(
          "Não é possível atualizar um cheque que já foi finalizado",
          409,
        );
      }

      const status = data.status
        ? this.parseStatus(data.status)
        : result.status;

      await transaction.receivedCheck.update({
        where: { id: data.id },
        data: {
          amount: data.amount,
          notes: data.notes,
          bankId: data.bankId,
          agency: data.agency,
          goodForAt: data.goodForAt,
          customerId: data.customerId,
          checkNumber: data.checkNumber,
          status,
        },
      });

      if (!result.cashBook) return;

      if (status === ReceivedCheckStatus.CANCELLED) {
        await transaction.account.update({
          where: { id: result.cashBook.accountId },
          data: {
            balance: {
              decrement: Number(result.cashBook.value),
            },
          },
        });

        await transaction.cashBook.delete({
          where: { id: result.cashBook.id },
        });
        return;
      }

      const oldValue = Number(result.cashBook.value);
      const newValue = data.amount;

      if (newValue !== oldValue) {
        await transaction.account.update({
          where: { id: result.cashBook.accountId },
          data: {
            balance: {
              increment: newValue - oldValue,
            },
          },
        });
      }

      await transaction.cashBook.update({
        where: { id: result.cashBook.id },
        data: {
          value: newValue,
          customerId: data.customerId ?? result.customerId,
          title: `Cheque recebido nº ${data.checkNumber ?? result.checkNumber}`,
          description: `Cheque recebido da agência ${data.agency ?? result.agency}`,
        },
      });
    });
  }

  async remove({ id }: RemoveReceivedCheckDto) {
    await this.databaseService.$transaction(async (transaction) => {
      const check = await transaction.receivedCheck.findUnique({
        where: { id },
        include: {
          cashBook: true,
        },
      });

      if (!check) {
        throw new HttpException("Cheque não encontrado.", 404);
      }

      if (check.status === ReceivedCheckStatus.FINALIZED) {
        throw new HttpException(
          "Não é possível remover um cheque utilizado.",
          409,
        );
      }

      if (check.cashBook) {
        await transaction.account.update({
          where: { id: check.cashBook.accountId },
          data: {
            balance: {
              decrement: Number(check.cashBook.value),
            },
          },
        });

        await transaction.cashBook.delete({
          where: { id: check.cashBook.id },
        });
      }

      await transaction.receivedCheck.update({
        where: { id: check.id },
        data: { status: ReceivedCheckStatus.CANCELLED },
      });
    });
  }

  async findByFilters({ checkNumber }: Partial<ReceivedCheckDTO>) {
    return this.databaseService.receivedCheck.findMany({
      where: checkNumber === undefined ? undefined : { checkNumber },
    });
  }

  async findByReceivedChecks(
    params: ReceivedCheckParams,
  ): Promise<{
    count: number;
    receivedChecks: ReceivedCheckWithRelations[];
  }> {
    await this.repairLegacyCashBookEntries();

    const search = params.search?.trim();
    const where: Prisma.ReceivedCheckWhereInput | undefined = search
      ? {
          ...params.where,
          OR: [
            {
              id: {
                in: (
                  await this.databaseService.$queryRaw<{ id: string }[]>`
                    SELECT received_check."id"
                    FROM "received_checks" AS received_check
                    LEFT JOIN "banks" AS bank
                      ON bank."id" = received_check."bankId"
                    LEFT JOIN "customers" AS customer
                      ON customer."id" = received_check."customerId"
                    WHERE strpos(
                      unaccent(lower(COALESCE(received_check."agency", ''))),
                      unaccent(lower(${search}))
                    ) > 0
                    OR strpos(
                      unaccent(lower(COALESCE(bank."name", ''))),
                      unaccent(lower(${search}))
                    ) > 0
                    OR strpos(
                      unaccent(lower(COALESCE(customer."name", ''))),
                      unaccent(lower(${search}))
                    ) > 0
                  `
                ).map(({ id }) => id),
              },
            },
            ...(Array.isArray(params.where?.OR)
              ? params.where.OR
              : params.where?.OR
                ? [params.where.OR]
                : []),
          ],
        }
      : params.where;

    const baseQuery = {
      skip: params.skip,
      where,
      take: params.take,
      orderBy: params.orderBy,
      include: {
        bank: true,
        customer: true,
      },
    } satisfies Prisma.ReceivedCheckFindManyArgs;

    const count = await this.databaseService.receivedCheck.count({ where });

    const receivedChecks =
      await this.databaseService.receivedCheck.findMany(baseQuery);

    return { count, receivedChecks };
  }

  private parseStatus(status: string): ReceivedCheckStatus {
    const statusUpper = status.toUpperCase();

    const value = ReceivedCheckStatus[statusUpper as ReceivedCheckStatus];

    if (value) return value;

    throw new Error(`Status inválido: ${status}`);
  }

  private async repairLegacyCashBookEntries(): Promise<void> {
    await this.databaseService.$transaction(async (transaction) => {
      const checks = await transaction.receivedCheck.findMany({
        where: {
          cashBook: null,
        },
      });

      const category = await transaction.financialCategory.findFirst({
        where: {
          name: "Recebimento de cheque de terceiro",
          accountType: AccountType.CASHBOOK,
          financialFlowType: FinancialFlowType.IN,
        },
      });

      if (!category) return;

      for (const check of checks) {
        const legacyEntry = await transaction.cashBook.findFirst({
          where: {
            title: `Cheque recebido nº ${check.checkNumber}`,
            value: check.amount,
            customerId: check.customerId,
            account: {
              accountType: AccountType.CASHBOOK,
            },
          },
          include: {
            financialCategory: true,
          },
        });

        if (!legacyEntry) continue;

        if (check.status === ReceivedCheckStatus.CANCELLED) {
          await transaction.cashBook.delete({
            where: { id: legacyEntry.id },
          });
          continue;
        }

        await transaction.cashBook.update({
          where: { id: legacyEntry.id },
          data: {
            financialCategoryId: category.id,
            receivedCheckId: check.id,
          },
        });

        if (
          legacyEntry.financialCategory.financialFlowType ===
          FinancialFlowType.OUT
        ) {
          await transaction.account.update({
            where: { id: legacyEntry.accountId },
            data: {
              balance: {
                increment: Number(check.amount),
              },
            },
          });
        }
      }
    });
  }
}

export const receivedCheckService = new ReceivedCheckService();
