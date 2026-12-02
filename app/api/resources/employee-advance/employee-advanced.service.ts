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

  async create({
    employeeId,
    financialCategoryId,
    ...data
  }: CreateEmployeeAdvanceDto): Promise<void> {
    await this.databaseService.employeeAdvance.create({
      data: {
        ...data,
        financialCategory: {
          connect: { id: financialCategoryId },
        },
        employee: {
          connect: { id: employeeId },
        },
      },
    });
  }

  async update(id: string, data: Partial<GetEmployeeAdvanceDto>) {
    await this.databaseService.employeeAdvance.update({
      where: { id },
      data,
    });
  }

  async findByName({ reasonName }: Partial<GetEmployeeAdvanceDto>) {
    return this.databaseService.employee.findFirst({
      where: { name: reasonName },
    });
  }

  async findMany(
    baseQuery: Prisma.EmployeeAdvanceFindManyArgs,
  ): Promise<GetEmployeeAdvanceDto[]> {
    const result = await this.databaseService.employeeAdvance.findMany({
      ...baseQuery,
    });

    return result.map((data) => this.mapEmployeeAdvance(data));
  }

  async findManyByFilters(
    baseQuery: Prisma.EmployeeAdvanceFindManyArgs,
  ): Promise<GetEmployeeAdvanceDto[]> {
    const result = await this.databaseService.employeeAdvance.findMany({
      ...baseQuery,
    });

    return result.map((employeeAdvanced) =>
      this.mapEmployeeAdvance(employeeAdvanced),
    );
  }

  async findCheckUsage(
    params: PaginationDto<
      Prisma.EmployeeAdvanceWhereInput,
      Prisma.EmployeeAdvanceSelect,
      Prisma.EmployeeAdvanceInclude,
      Prisma.EmployeeAdvanceOrderByWithRelationInput
    >,
  ): Promise<GetEmployeeAdvanceDtoParams> {
    const baseQuery: Prisma.EmployeeAdvanceFindManyArgs = {
      skip: params.skip,
      where: params.where,
      take: params.take,
      orderBy: params.orderBy,
    };

    if (params.select) baseQuery.select = params.select;
    if (params.include) baseQuery.include = params.include;

    const count = await this.databaseService.employeeAdvance.count({
      where: baseQuery.where,
    });

    if (params.where)
      return {
        count,
        employeeAdvanced: await this.findManyByFilters(baseQuery),
      };

    return { count, employeeAdvanced: await this.findMany(baseQuery) };
  }

  private mapEmployeeAdvance(
    item: EmployeeAdvance & {
      reason?: { name: string } | null;
    },
  ): GetEmployeeAdvanceDto {
    return {
      id: item.id,
      createdAt: item.createdAt,
      amount: Number(item.amount),
      employeeId: item.employeeId,
      reasonName: item.reason?.name ?? "",
      financialCategoryId: item.financialCategoryId,
    };
  }
}

export const exployeeAdvancedService = new EmployeeAdvanceService();
