// Copyright (c) 2026-04-11
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import {
  CreateReceivedCheckDTO,
  GetReceivedCheckParamsDto,
  ReceivedCheckDTO,
  ReceivedCheckParams,
  UpdateReceivedCheckDTO,
} from "../../dto/receive-check.dto";
import { requestService } from "../requestService/requestService";

class ReceiveCheckService {
  private readonly url: string;

  constructor() {
    this.url = "/received-check";
  }

  create(data: CreateReceivedCheckDTO) {
    return requestService.post<
      CreateReceivedCheckDTO,
      Pick<ReceivedCheckDTO, "id" | "checkNumber">
    >(this.url, data);
  }

  update(data: UpdateReceivedCheckDTO) {
    return requestService.update(this.url, data);
  }

  findAll(data: ReceivedCheckParams) {
    return requestService.getAll<
      ReceivedCheckParams,
      GetReceivedCheckParamsDto
    >(this.url, data);
  }

  remove(id: string) {
    return requestService.delete(this.url, id);
  }
}

export const receiveCheckService = new ReceiveCheckService();
