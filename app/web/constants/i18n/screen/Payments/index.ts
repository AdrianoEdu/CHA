// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

export const SCREEN_I18N_PAYMENTS = {
  title: "Listagem de pagamentos",
  columns: {
    createdAt: "Criado em",
    name: "Nome",
    dueDate: "Data de vencimento",
    amount: "Valor",
    paidAt: "Data de pagamento",
    recipient: "Destinatário",
    status: "Status",
    actions: "Ações",
  },
  status: {
    paid: "Pago",
    overdue: "Atrasado",
    onTime: "Em dia",
  },
  selectMonth: "Selecione o mês",
  messages: {
    createSuccess: "Pagamento registrado com sucesso",
    createError: "Erro ao registrar o pagamento",
    updateSuccess: "Pagamento atualizado com sucesso",
    updateError: "Erro ao atualizar o pagamento",
    removeSuccess: "Pagamento removido com sucesso",
    removeError: "Erro ao remover o pagamento",
  },
};
