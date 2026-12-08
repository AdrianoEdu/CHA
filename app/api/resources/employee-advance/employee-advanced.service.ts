
// Copyright (c) 2026-03-14
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { EmployeeAdvance, Prisma } from "@/app/generated/prisma";
import { PaginationDto } from "../../dto/Pagination/Pagination";
import { databaseService } from "../../providers/database/DatabaseService";
import {
  CreateEmployeeAdvanceDto,
  GetEmployeeAdvanceDto,
  GetEmployeeAdvanceDtoParams,
} from "../../dto/EmployeeAdvance/employeeAdvance";

class EmployeeAdvanceService {
  private databaseService = databaseService;

  async create(data: CreateEmployeeAdvanceDto): Promise<void> {
    console.log("EmployeeAdvance recebido:", data);
    console.log("financialCategoryId:", data.financialCategoryId);
    console.log("financialCategoryid:", (data as any).financialCategoryid);

    const {
      employeeId,
      financialCategoryId,
      ...rest
    } = data;

    await this.databaseService.employeeAdvance.create({
      data: {
        ...rest,
        employee: {
          connect: {
            id: employeeId,
          },
        },
        financialCategory: {
          connect: {
            id: financialCategoryId,
          },
        },
      },
    });
  }
  async update(id: string, data: Partial<GetEmployeeAdvanceDto>) {
    const updateData: Prisma.EmployeeAdvanceUpdateInput = {};

    if (data.amount !== undefined) {
      updateData.amount = data.amount;
    }

    if (data.employeeId) {
      updateData.employee = {
        connect: {
          id: data.employeeId,
        },
      };
    }

    if (data.financialCategoryId) {
      updateData.financialCategory = {
        connect: {
          id: data.financialCategoryId,
        },
      };
    }

    await this.databaseService.employeeAdvance.update({
      where: { id },
      data: updateData,
    });
  }

  async findByName({ reasonName }: Partial<GetEmployeeAdvanceDto>) {
    if (!reasonName) return null;

    return this.databaseService.financialCategory.findFirst({
      where: {
        name: reasonName,
      },
    });
  }

  async findMany(
    baseQuery: Prisma.EmployeeAdvanceFindManyArgs,
  ): Promise<GetEmployeeAdvanceDto[]> {
    const query = this.normalizeQuery(baseQuery);

    const result = await this.databaseService.employeeAdvance.findMany({
      ...query,
    });

    return result.map((data) => this.mapEmployeeAdvance(data));
  }

  async findManyByFilters(
    baseQuery: Prisma.EmployeeAdvanceFindManyArgs,
  ): Promise<GetEmployeeAdvanceDto[]> {
    const query = this.normalizeQuery(baseQuery);

    const result = await this.databaseService.employeeAdvance.findMany({
      ...query,
    });

    return result.map((data) => this.mapEmployeeAdvance(data));
  }

  async findCheckUsage(
    params: PaginationDto<
      Prisma.EmployeeAdvanceWhereInput,
      Prisma.EmployeeAdvanceSelect,
      Prisma.EmployeeAdvanceInclude,
      Prisma.EmployeeAdvanceOrderByWithRelationInput
    >,
  ): Promise<GetEmployeeAdvanceDtoParams> {
    const search = params.search?.trim();
    const where: Prisma.EmployeeAdvanceWhereInput | undefined = search
      ? {
          ...params.where,
          OR: [
            {
              id: {
                in: (
                  await this.databaseService.$queryRaw<{ id: string }[]>`
                    SELECT employee_advance."id"
                    FROM "employee_advances" AS employee_advance
                    INNER JOIN "financial_categories" AS financial_category
                      ON financial_category."id" = employee_advance."financialCategoryId"
                    WHERE strpos(
                      unaccent(lower(COALESCE(financial_category."name", ''))),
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

    const baseQuery: Prisma.EmployeeAdvanceFindManyArgs = {
      skip: params.skip,
      where,
      take: params.take,
      orderBy: params.orderBy,
    };

    if (params.select) {
      baseQuery.select = params.select;
    }

    if (params.include) {
      baseQuery.include = params.include;
    }

    const count = await this.databaseService.employeeAdvance.count({
      where,
    });

    const employeeAdvanced = where
      ? await this.findManyByFilters(baseQuery)
      : await this.findMany(baseQuery);

    return {
      count,
      employeeAdvanced,
    };
  }

  private normalizeQuery(
    baseQuery: Prisma.EmployeeAdvanceFindManyArgs,
  ): Prisma.EmployeeAdvanceFindManyArgs {
    const query = { ...baseQuery };

    if (query.include) {
      const include = {
        ...query.include,
      } as Record<string, unknown>;

      if (include.reason) {
        include.financialCategory = include.reason;
        delete include.reason;
      }

      query.include = include as Prisma.EmployeeAdvanceInclude;
    }

    return query;
  }

  private mapEmployeeAdvance(
    item: EmployeeAdvance & {
      financialCategory?: {
        name: string;
      } | null;
    },
  ): GetEmployeeAdvanceDto {
    return {
      id: item.id,
      createdAt: item.createdAt,
      amount: Number(item.amount),
      employeeId: item.employeeId,
      reasonName: item.financialCategory?.name ?? "",
      financialCategoryId: item.financialCategoryId,
    };
  }
}

export const exployeeAdvancedService = new EmployeeAdvanceService();
