// Copyright (c) 2026-08-14
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { CreateCustomerDto, UpdateCustomerDto } from "../../dto/customer.dto";
import { Regex } from "../../constants/regex";
import { formatCNPJ, formatCPF } from "../inputFormatter";

type ValidateCustomerFormProps = {
  customer: UpdateCustomerDto | CreateCustomerDto;
  maxLength: number;
};

export function validateCustomerForm({
  customer,
  maxLength,
}: ValidateCustomerFormProps): boolean {
  const document = formatCustomerDocument(customer.code ?? "");
  const documentRegex = maxLength === 18 ? Regex.onlyCNPJ : Regex.onlyCPF;

  return (
    !!customer.numberId &&
    !!customer.name?.trim() &&
    document.length === maxLength &&
    documentRegex.test(document) &&
    !!customer.phone?.trim() &&
    !!customer.email?.trim() &&
    !!customer.address?.trim()
  );
}

export function formatCustomerDocument(value: string): string {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 11) return formatCPF(digits).formatted;
  if (digits.length === 14) return formatCNPJ(digits).formatted;

  return value;
}

export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length === 0) {
    return "";
  }

  const ddd = digits.slice(0, 2);
  const number = digits.slice(2);

  if (digits.length <= 2) {
    return `(${ddd}`;
  }

  if (number.startsWith("9")) {
    return `(${ddd}) ${number.slice(0, 5)}${number.length > 5 ? `-${number.slice(5, 9)}` : ""
      }`;
  }

  return `(${ddd}) ${number.slice(0, 4)}${number.length > 4 ? `-${number.slice(4, 8)}` : ""
    }`;
}
