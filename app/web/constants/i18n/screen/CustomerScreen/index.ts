// Copyright (c) 2026-11-26
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Eduardo Trentin Junior.
// All rights reserved.

export const SCREEN_I18N_CUSTOMER_SCREEN = {
  Table: {
    title: 'Clientes',
    columns: {
      identification: 'identificação',
      createdAt: 'Criado em',
      customerName: 'Nome do cliente',
      phone: 'Telefone',
      address: 'Endereço',
      email: 'Email',
      cnpj: 'CPF/CNPJ',
      active: 'Ativo?',
      actions: 'Ações',
    },
  },
  register: {
    title: 'Novo cliente',
    legalEntity: "Pessoa jurídica?",
  },
  label: {
    customerName: 'Inserir nome',
    customerCode: 'Inserir código do cliente',
    phone: 'Inserir o telefone',
    email: 'Inserir o email',
    address: 'Inserir endereço:',
    CNPJ: "Informe o CNPJ",
    CPF: "Informe o CPF",
  },
  messages: {
    createSuccess: 'Cliente registrado com sucesso',
    createError: 'Houve um erro para registar o cleinte, tente novamente',
    updateSucess: 'Cliente atualizado com sucesso',
    updateError: 'Houve um erro ao atualizar o cliente, tente novamente',
  }
}




