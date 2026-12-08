// Copyright (c) 2026-03-11
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

export const Regex = {
  onlyNumbers: new RegExp("^\\d+$"),
  onlyText: new RegExp("^[A-Za-zÀ-ÿ\\s]+$"),
  onlyEmail: new RegExp(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
  onlyCPF: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
  onlyCNPJ: /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/,
};

export const CHECK_NUMBER_MAX_LENGTH = 13;

export function isValidCheckNumber(value: string): boolean {
  return (
    Regex.onlyNumbers.test(value) &&
    value.length <= CHECK_NUMBER_MAX_LENGTH
  );
}
