// Copyright (c) 2026-11-07
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { Prisma } from "@/app/generated/prisma";
import { PaginationDto } from "../../dto/Pagination/Pagination";
import { databaseService } from "../../providers/database/DatabaseService";
import { HttpException } from "../../error/HttpException";
import {
  CreateRecurringPaymentDto,
  GetRecurringPaymentDto,
  GetRecurringPaymentDtoParams,
  RemoverRecurringPaymentDto,
  UpdateRecurringPaymentDto,
} from "../../dto/RecurringPayment/recurringPayment";

class RecurringPaymentService {
  private databaseService = databaseService;

  async create(data: CreateRecurringPaymentDto): Promise<void> {
    await this.databaseService.recurringPayment.create({
      data,
    });
  }

  async update(data: UpdateRecurringPaymentDto): Promise<void> {
    const { id, ...updateData } = data;

    await this.databaseService.recurringPayment.update({
      where: { id },
      data: updateData,
    });
  }

  async findRecurringPayment(
    params: PaginationDto<
      Prisma.RecurringPaymentWhereInput,
      Prisma.RecurringPaymentSelect,
      Prisma.RecurringPaymentInclude,
      Prisma.RecurringPaymentOrderByWithRelationInput
    >,
  ): Promise<GetRecurringPaymentDtoParams> {
    const search = params.search?.trim();
    const where: Prisma.RecurringPaymentWhereInput | undefined = search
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
                    SELECT recurring_payment."id"
                    FROM "recurring-payment" AS recurring_payment
                    LEFT JOIN "employees" AS employee
                      ON employee."id" = recurring_payment."employeeId"
                    WHERE strpos(
                      unaccent(lower(COALESCE(recurring_payment."name", ''))),
                      unaccent(lower(${search}))
                    ) > 0
                    OR strpos(
                      unaccent(lower(COALESCE(employee."name", ''))),
                      unaccent(lower(${search}))
                    ) > 0
                  `
                ).map(({ id }) => id),
              },
            },
          ],
        }
      : params.where;

    const baseQuery: Prisma.RecurringPaymentFindManyArgs = {
      skip: params.skip,
      where,
      take: params.take,
      orderBy: params.orderBy,
    };

    if (params.select) {
      baseQuery.select = params.select;
      baseQuery.select.employee = true;
    }

    if (params.include) {
      baseQuery.include = params.include;
      baseQuery.include.employee = true;
    }

    if (!params.select && !params.include) {
      baseQuery.include = {
        employee: true,
      };
    }

    const count = await this.databaseService.recurringPayment.count({
      where: baseQuery.where,
    });

    const recurringPayment =
      await this.databaseService.recurringPayment.findMany({
        ...baseQuery,
      });

    return {
      count,
      recurringPayment: recurringPayment as GetRecurringPaymentDto[],
    };
  }

  async findMany(
    baseQuery: Prisma.RecurringPaymentFindManyArgs,
  ): Promise<GetRecurringPaymentDto[]> {
    const result = await this.databaseService.recurringPayment.findMany({
      ...baseQuery,
    });

    return result as GetRecurringPaymentDto[];
  }

  async findManyByFilters(
    baseQuery: Prisma.RecurringPaymentFindManyArgs,
  ): Promise<GetRecurringPaymentDto[]> {
    const result = await this.databaseService.recurringPayment.findMany({
      ...baseQuery,
    });

    return result as GetRecurringPaymentDto[];
  }

  async remove({ id }: RemoverRecurringPaymentDto): Promise<void> {
    const recurringPayment =
      await this.databaseService.recurringPayment.findUnique({
        where: { id },
      });

    if (!recurringPayment) {
      throw new HttpException("Pagamento recorrente não encontrado.", 404);
    }

    const count = await this.databaseService.payment.count({
      where: { recurringPaymentId: id },
    });

    if (count > 0) {
      throw new HttpException(
        "Não é possível excluir este pagamento recorrente, pois existem pagamentos associados a ele.",
        400,
      );
    }

    await this.databaseService.recurringPayment.delete({
      where: { id },
    });
  }
}

export const recurringPaymentService = new RecurringPaymentService();
