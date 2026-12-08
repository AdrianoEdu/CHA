// Copyright (c) 2026-06-28
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { AccountType, Prisma } from "@/app/generated/prisma";
import {
  CreateAccountDto,
  GetAccountDto,
  GetAccountParamsDto,
  UpdateAccountDto,
} from "../../dto/Account/Account";
import { PaginationDto } from "../../dto/Pagination/Pagination";
import { databaseService } from "../../providers/database/DatabaseService";
import { AccountWithRelations } from "./type";
import { NotFoundException } from "../../error/NotFoundException";
import { BadRequestException } from "../../error/BadRequestException";

class AccountService {
  private databaseService = databaseService;

  async create(data: CreateAccountDto) {
    return this.databaseService.account.create({
      data,
      include: { bank: true },
    });
  }

  async update(data: UpdateAccountDto): Promise<void> {
    await this.databaseService.account.update({
      data: { ...data },
      where: { id: data.id },
    });
  }

  async delete(id: string): Promise<void> {
    const account = await databaseService.account.findUnique({
      where: { id },
      include: {
        bankStatement: true,
        cashBook: true,
      },
    });

    if (!account) {
      throw new NotFoundException("Conta não encontrada.");
    }

    if (account.bankStatement.length > 0 || account.cashBook.length > 0) {
      throw new BadRequestException(
        "Não é possível excluir esta conta, pois existem movimentações vinculadas a ela."
      );
    }

    await databaseService.account.delete({
      where: { id },
    });
  }

  async findAccount({
    skip,
    where,
    take,
    select,
    include,
    orderBy,
    search,
  }: PaginationDto<
    Prisma.AccountWhereInput,
    Prisma.AccountSelect,
    Prisma.AccountInclude,
    Prisma.AccountOrderByWithRelationInput
  >): Promise<GetAccountParamsDto> {
    const searchTerm = search?.trim();
    const queryWhere: Prisma.AccountWhereInput | undefined = searchTerm
      ? {
          ...where,
          AND: [
            ...(Array.isArray(where?.AND)
              ? where.AND
              : where?.AND
                ? [where.AND]
                : []),
            {
              id: {
                in: (
                  await this.databaseService.$queryRaw<{ id: string }[]>`
                    SELECT account."id"
                    FROM "Account" AS account
                    LEFT JOIN "banks" AS bank ON bank."id" = account."bankId"
                    WHERE strpos(
                      unaccent(lower(COALESCE(account."accountNumber", ''))),
                      unaccent(lower(${searchTerm}))
                    ) > 0
                    OR strpos(
                      unaccent(lower(COALESCE(bank."name", ''))),
                      unaccent(lower(${searchTerm}))
                    ) > 0
                  `
                ).map(({ id }) => id),
              },
            },
          ],
        }
      : where;

    const baseQuery: Prisma.AccountFindManyArgs = {
      skip,
      where: queryWhere,
      select,
      include,
      take,
      orderBy,
    };

    const count = await this.databaseService.account.count({ where: queryWhere });

    if (queryWhere) return { count, account: await this.findMany(baseQuery) };

    return { count, account: await this.findMany(baseQuery) };
  }

  async findMany(baseQuery: Prisma.AccountFindManyArgs) {
    return this.mapAccount(
      // @ts-ignore
      await this.databaseService.account.findMany({
        ...baseQuery,
      }),
    );
  }

  private mapAccount(data: AccountWithRelations[]): GetAccountDto[] {
    return data.map((account) => ({
      id: account.id,
      bank: account.bank,
      createdAt: account.createdAt,
      balance: Number(account.balance),
      accountType: account.accountType,
      accountNumber: account.accountNumber,
    }));
  }
}

export const accountService = new AccountService();
