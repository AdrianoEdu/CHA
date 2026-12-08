// Copyright (c) 2026-03-22
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import {
  CreateFinancialCategoryDto,
  GetFinancialCategoryDto,
  GetFinancialCategoryParamsDto,
  RemoveFinancialCategoryDto,
  UpdateFinancialCategoryDto,
} from "@/app/api/dto/FinancialCategory/FinancialCategory";
import { PaginationDto } from "@/app/api/dto/Pagination/Pagination";
import { HttpException } from "@/app/api/error/HttpException";
import { NotFoundException } from "@/app/api/error/NotFoundException";
import { databaseService } from "@/app/api/providers/database/DatabaseService";
import { Prisma } from "@/app/generated/prisma";

class FinancialCategoryService {
  private databaseService;

  constructor() {
    this.databaseService = databaseService;
  }

  async create(data: CreateFinancialCategoryDto) {
    return this.databaseService.financialCategory.create({ data });
  }

  async update(data: UpdateFinancialCategoryDto) {
    return this.databaseService.financialCategory.update({
      where: { id: data.id },
      data,
    });
  }

  async findFinancialCategory(
    params: PaginationDto<
      Prisma.FinancialCategoryWhereInput,
      Prisma.FinancialCategorySelect,
      Prisma.FinancialCategoryInclude,
      Prisma.FinancialCategoryOrderByWithRelationInput
    >,
  ): Promise<GetFinancialCategoryParamsDto> {
    const search = params.search?.trim();
    const where: Prisma.FinancialCategoryWhereInput | undefined = search
      ? {
          ...params.where,
          AND: [
            ...(Array.isArray(params.where?.AND)
              ? params.where.AND
              : params.where?.AND
                ? [params.where.AND]
                : []),
            {
              id: {
                in: (
                  await this.databaseService.$queryRaw<{ id: string }[]>`
                    SELECT "id"
                    FROM "financial_categories"
                    WHERE strpos(
                      unaccent(lower(COALESCE("name", ''))),
                      unaccent(lower(${search}))
                    ) > 0
                  `
                ).map(({ id }) => id),
              },
            },
          ],
        }
      : params.where;

    const baseQuery: Prisma.FinancialCategoryFindManyArgs = {
      skip: params.skip,
      where,
      take: params.take,
      orderBy: params.orderBy,
    };

    if (params.select) baseQuery.select = params.select;
    if (params.include) baseQuery.include = params.include;

    const count = await this.databaseService.financialCategory.count({
      where: baseQuery.where,
    });

    if (where)
      return {
        count,
        financialCategories: await this.findManyByFilters(baseQuery),
      };

    return { count, financialCategories: await this.findMany(baseQuery) };
  }

  async findManyByFilters(
    baseQuery: Prisma.FinancialCategoryFindManyArgs,
  ): Promise<GetFinancialCategoryDto[]> {
    const result = await this.databaseService.financialCategory.findMany({
      ...baseQuery,
    });

    return result;
  }

  async findMany(
    baseQuery: Prisma.FinancialCategoryFindManyArgs,
  ): Promise<GetFinancialCategoryDto[]> {
    return this.databaseService.financialCategory.findMany({
      ...baseQuery,
    });
  }

  async findByName({ name }: Partial<UpdateFinancialCategoryDto>) {
    return this.databaseService.customer.findMany({ where: { name } });
  }

  async delete({ id }: RemoveFinancialCategoryDto) {
    const removedFinancialCategory =
      await this.databaseService.financialCategory.findFirst({ where: { id } });

    if (!removedFinancialCategory)
      throw new HttpException("Categoria financieira não encotrada", 404);

    await this.databaseService.financialCategory.delete({
      where: { id: removedFinancialCategory.id },
    });
  }
}

export const financialCategoryService = new FinancialCategoryService();
