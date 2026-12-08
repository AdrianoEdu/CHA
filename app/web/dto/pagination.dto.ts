// Copyright (c) 2026-03-03
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

export type PaginationDto<WHERE, SELECT, INCLUDE, ORDERBY> = {
  skip?: number;
  take?: number;
  all?: boolean;
  search?: string;
  where?: WHERE;
  select?: SELECT;
  include?: INCLUDE;
  orderBy?: ORDERBY;
  lastSynced?: string;
};

export type DateRangeFilter = {
  gte?: Date;
  lt?: Date;
};
