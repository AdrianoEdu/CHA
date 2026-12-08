// Copyright (c) 2026-03-19
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import {
  CreateCustomerDto,
  CustomerParams,
  GetCustomerDto,
  GetCustomerDtoParams,
  UpdateCustomerDto,
} from "../../dto/customer.dto";
import { requestService } from "../requestService/requestService";

class CustomerService {
  private readonly url: string;

  constructor() {
    this.url = "/customer";
  }

  update(data: UpdateCustomerDto) {
    return requestService.update<UpdateCustomerDto, void>(this.url, data);
  }

  create(data: CreateCustomerDto) {
    return requestService.post<CreateCustomerDto, GetCustomerDto>(
      this.url,
      data,
    );
  }

  findAll(data?: CustomerParams): Promise<GetCustomerDtoParams> {
    return requestService.getAll<CustomerParams, GetCustomerDtoParams>(
      this.url,
      data,
    );
  }

  delete(id: string) {
    return requestService.delete(this.url, id);
  }
}

export const customerService = new CustomerService();
