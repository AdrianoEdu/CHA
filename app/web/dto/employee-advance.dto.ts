// Copyright (c) 2026-03-14
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { ActionDto } from "./auth.dto";
import { DateRangeFilter, PaginationDto } from "./pagination.dto";

export interface CreateEmployeeAdvanceDto {
  amount: number;
  employeeId: string;
  financialCategoryId: string;
}

export interface GetAllEmployeeAdvanceDto {
  id: string;
  amount: number;
  createdAt: Date;
  employeeId: string;
  reasonName: string;
}

export interface UpdateEmployeeAdvanveDto {
  id: string;
  amount?: number;
  employeeId?: string;
  reasonName?: string;
  financialCategoryId: string;
}

export interface SendEmployeeAdvanceDto
  extends ActionDto, GetAllEmployeeAdvanceDto { }

export type EmployeeAdvanceWhere = Omit<
  Partial<GetAllEmployeeAdvanceDto>,
  "reasonName" | "createdAt"
> & {
  createdAt?: DateRangeFilter;
  employeeId?: string;
  OR?: Array<{ amount: number }>;
};

export type EmployeeAdvanceParams = PaginationDto<
  EmployeeAdvanceWhere,
  any,
  any,
  any
>;

export type EmployeeAdvanceDtoParams = {
  count: number;
  employeeAdvanced: GetAllEmployeeAdvanceDto[];
};
