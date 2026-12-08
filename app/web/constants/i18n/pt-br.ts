// Copyright (c) 2026-03-11
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { MODAL_I18N } from "./components/Modal";
import { COMBOBOX_I18N } from "./components/Combobox";
import { SCREEN_I18N_FINANCIAL_CATEGORY } from "./screen/FinancialCategory";
import { SCREEN_I18N_BANK_STATEMENT } from "./screen/BankStatement";
import { SCREEN_I18N_ACCOUNT } from "./screen/AccountScreen";
import { ENUM_I18N } from "./enum";
import { SCREEN_I18N_BANK_SCREEN } from "./screen/BankScreen";
import { SCREEN_I18N_CUSTOMER_SCREEN } from "./screen/CustomerScreen";
import { REGEX_i18N } from "./Regex";
import { SCREEN_I18N_UI } from "./screen/UI";
import { SCREEN_I18N_EMPLOYEE_ADVANCED } from "./screen/EmployeeAdvanced";
import { SCREEN_I18N_HOME } from "./screen/Home";
import { SCREEN_I18N_SETTINGS } from "./screen/Settings";
import { SCREEN_I18N_RECEIVED_CHECKS } from "./screen/ReceivedChecks";
import { SCREEN_I18N_PAYMENTS } from "./screen/Payments";
import { SCREEN_I18N_RECURRING_PAYMENTS } from "./screen/RecurringPayments";
import { SCREEN_I18N_EMPLOYEE_SCREEN } from "./screen/EmployeeScreen";
import { SCREEN_I18N_EMPLOYEE_REGISTER } from "./screen/EmployeeRegister";
import { SCREEN_I18N_CASH_BOOK } from "./screen/CashBook";
import { SCREEN_I18N_EMPLOYEE_COMPLEMENTARY } from "./screen/EmployeeComplementary";
import { SCREEN_I18N_REPORTS } from "./screen/Reports";
import { SCREEN_I18N_QUICK_CREATE } from "./screen/QuickCreate";
import { SCREEN_I18N_DASHBOARD } from "./screen/Dashboard";

export const PtBr = {
  Components: {
    ComboBox: { ...COMBOBOX_I18N },
    Modal: {
      Generic: { ...MODAL_I18N.Generic },
      UpsertBank: { ...MODAL_I18N.UpsertBank },
      RemoveModal: { ...MODAL_I18N.RemoveModal },
      UpsertAccount: { ...MODAL_I18N.UpsertAccount },
      UpsertCustomer: { ...MODAL_I18N.UpsertCustomer },
      EmployeeAdvanced: { ...MODAL_I18N.EmployeeAdvanced },
      UpdateStatusEntityModal: { ...MODAL_I18N.UpdateStatusEntityModal },
      UpsertFinancialCategory: { ...MODAL_I18N.UpsertFinancialCategory },
      UpsertFinancialEntryModal: { ...MODAL_I18N.UpsertFinancialEntryModal },
      UpsertBankStatement: {
        registerTitle: "Registrar extrato",
        updateTitle: "Atualizar extrato",
      },
      UpsertCashBook: {
        registerTitle: "Registrar livro caixa",
        updateTitle: "Atualizar livro caixa",
      },
      UpsertEmployee: {
        updateTitle: "Atualizar functionário",
        registerTitle: "Registrar funcionário",
        inputNamePlaceholder: "Informe o nome do funcionário",
        errorEmptyName: "Por favor, informe o nome do funcionário.",
        errorInvalidName: "Por favor, informe um nome válido (apenas letras).",
        successRegisterEmployee: "Funcionário registrado com sucesso",
        successUpdateEmployee: "Funcionário atualizado com sucesso",
      },
      DeactiveEntity: {
        employee: {
          activateTitle: "Habilitar funcionário",
          deactivateTitle: "Desativar funcionário",
          activateDescription:
            "Tem certeza que deseja ativar este funcionário? Ele poderá acessar o sistema novamente.",
          deactivateDescription:
            "Tem certeza que deseja desativar este funcionário? Ele não poderá acessar o sistema enquanto estiver desativado.",
          confirmActivateButton: "Ativar",
          confirmDeactivateButton: "Desativar",
          successActive: "O funcionário foi ativado com sucesso.",
          successDeactive: "O funcionário foi desativado com sucesso.",
        },
      },
      RemoveEmployee: {
        title: "Remoção de funcionário",
        message: "Atenção: você realmente deseja remover este funcionário?",
        description:
          "Após a remoção, o funcionário não poderá mais ser utilizado no sistema. Utilize esta opção apenas quando o cadastro tiver sido realizado de forma incorreta.",
        successRemoveEmployee: "funcionário removido com sucesso.",
      },
      AdvanceReason: {
        description:
          "Tem certeza de que deseja remover este registro? Após a exclusão, não será possível recuperar esta informação.",
      },
    },
  },
  Screen: {
    UI: { ...SCREEN_I18N_UI },
    Login: {
      button: "Entrar",
      loadingButton: "Entrando...",
      loadingMessage: "Validando suas credenciais. Aguarde...",
      Input: {
        labelUser: "Informe seu usuário",
        labelPassword: "Informe a sua senha",
      },
      Toast: {
        authError: "Erro ao autenticar usuário",
        authSuccess: "Usuário autenticado com sucesso",
        systemDownError: "Sistema fora do Ar, tente novamente mais tarde",
      },
    },
    AccountScreen: { ...SCREEN_I18N_ACCOUNT },
    BankScreen: { ...SCREEN_I18N_BANK_SCREEN },
    BankStatement: { ...SCREEN_I18N_BANK_STATEMENT },
    CustomerScreen: { ...SCREEN_I18N_CUSTOMER_SCREEN },
    FinancialCategory: { ...SCREEN_I18N_FINANCIAL_CATEGORY },
    EmployeeAdvanced: { ...SCREEN_I18N_EMPLOYEE_ADVANCED },
    Home: { ...SCREEN_I18N_HOME },
    Settings: { ...SCREEN_I18N_SETTINGS },
    ReceivedChecks: { ...SCREEN_I18N_RECEIVED_CHECKS },
    Payments: { ...SCREEN_I18N_PAYMENTS },
    RecurringPayments: { ...SCREEN_I18N_RECURRING_PAYMENTS },
    EmployeeScreen: { ...SCREEN_I18N_EMPLOYEE_SCREEN },
    EmployeeRegister: { ...SCREEN_I18N_EMPLOYEE_REGISTER },
    CashBook: { ...SCREEN_I18N_CASH_BOOK },
    EmployeeComplementary: { ...SCREEN_I18N_EMPLOYEE_COMPLEMENTARY },
    Reports: { ...SCREEN_I18N_REPORTS },
    QuickCreate: { ...SCREEN_I18N_QUICK_CREATE },
    Dashboard: { ...SCREEN_I18N_DASHBOARD },
  },
  ENUM_I18N: { ...ENUM_I18N },
  REGEX_i18N: { ...REGEX_i18N },
};
