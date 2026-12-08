// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

export const SCREEN_I18N_RECEIVED_CHECKS = {
  title: "Cheques recebidos",
  columns: {
    createdAt: "Criado em",
    customer: "Nome do cliente",
    bank: "Banco",
    agency: "Agência",
    check: "Cheque",
    goodFor: "Bom para",
    amount: "Valor",
    status: "Status",
    actions: "Ações",
  },
  status: {
    RECEIVED: "Recebido",
    FINALIZED: "Finalizado",
    CANCELLED: "Cancelado",
  },
  messages: {
    createSuccess: "Cheque registrado com sucesso",
    createError: "Erro ao registrar o cheque",
    updateSuccess: "Cheque atualizado com sucesso",
    updateError: "Erro ao atualizar o cheque",
    removeSuccess: "Cheque recebido cancelado com sucesso",
    removeError: "Erro ao cancelar cheque",
  },
};
