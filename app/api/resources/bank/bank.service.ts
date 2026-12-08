// Copyright (c) 2026-03-12
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { Prisma } from "@/app/generated/prisma";
import {
  GetBankDto,
  GetBankDtoParams,
  RemoveBankDto,
  UpdateBankDto,
} from "../../dto/Bank/bank";
import { PaginationDto } from "../../dto/Pagination/Pagination";
import { databaseService } from "../../providers/database/DatabaseService";
import { HttpException } from "../../error/HttpException";
import { CreateBankDto } from "@/app/web/dto/bank.dto";

class BankService {
  private databaseService = databaseService;

  async create({ agencies, name }: CreateBankDto): Promise<GetBankDto> {
    return this.databaseService.bank.create({ data: { name, agencies } });
  }

  async update(data: UpdateBankDto): Promise<void> {
    await this.databaseService.bank.update({
      where: { id: data.id },
      data,
    });
  }

  async findBank(
    params: PaginationDto<
      Prisma.BankWhereInput,
      Prisma.BankSelect,
      Prisma.BankInclude,
      Prisma.BankOrderByWithRelationInput
    >,
  ): Promise<GetBankDtoParams> {
    const search = params.search?.trim();
    const where: Prisma.BankWhereInput | undefined = search
      ? {
          ...params.where,
          OR: [
            {
              id: {
                in: (
                  await this.databaseService.$queryRaw<{ id: string }[]>`
                    SELECT bank."id"
                    FROM "banks" AS bank
                    WHERE strpos(
                      unaccent(lower(COALESCE(bank."name", ''))),
                      unaccent(lower(${search}))
                    ) > 0
                    OR EXISTS (
                      SELECT 1
                      FROM unnest(bank."agencies") AS agency(value)
                      WHERE strpos(
                        unaccent(lower(agency.value)),
                        unaccent(lower(${search}))
                      ) > 0
                    )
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

    const baseQuery: Prisma.BankFindManyArgs = {
      skip: params.skip,
      where,
      take: params.take,
      orderBy: params.orderBy,
    };

    if (params.select) baseQuery.select = params.select;
    if (params.include) baseQuery.include = params.include;

    const count = await this.databaseService.bank.count({
      where: baseQuery.where,
    });

    if (where)
      return { count, banks: await this.findManyByFilters(baseQuery) };

    return { count, banks: await this.findMany(baseQuery) };
  }

  async findMany(baseQuery: Prisma.BankFindManyArgs): Promise<GetBankDto[]> {
    return await this.databaseService.bank.findMany({
      ...baseQuery,
    });
  }

  async findManyByFilters(
    baseQuery: Prisma.BankFindManyArgs,
  ): Promise<GetBankDto[]> {
    const result = await this.databaseService.bank.findMany({
      ...baseQuery,
    });

    return result;
  }

  async remove({ id }: RemoveBankDto) {
    const count = await this.databaseService.receivedCheck.count({
      where: { bankId: id },
    });

    if (count > 0)
      throw new HttpException(
        "Já existem registros de adiantamento associados a este motivo.",
        400,
      );

    const removedBank = await this.databaseService.bank.findFirst({
      where: { id },
    });

    if (!removedBank) {
      throw new HttpException("Banco não encontrado.", 404);
    }

    await this.databaseService.bank.delete({ where: { id: removedBank?.id } });
  }
}

export const bankService = new BankService();
