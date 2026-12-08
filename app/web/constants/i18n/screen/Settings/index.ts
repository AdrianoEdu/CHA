// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

export const SCREEN_I18N_SETTINGS = {
  validation: {
    intervalHours: "O intervalo deve estar entre 1 e 12 horas.",
    runHour: "O horário deve estar entre 0 e 23.",
    expirationRequired: "Informe um tempo de expiração válido.",
    expirationRange: "O tempo de expiração deve estar entre 1 e 365.",
    chooseIntervalOrFixedTime: "Escolha um intervalo ou um horário fixo.",
    requireIntervalOrFixedTime: "Informe um intervalo ou um horário fixo.",
    invalidTimeUnit: "Selecione uma unidade de tempo válida.",
  },
  messages: {
    loadError: "Não foi possível carregar as configurações.",
    saveSuccess: "Configurações salvas com sucesso!",
    saveError: "Não foi possível salvar as configurações.",
    selectBackup: "Selecione um arquivo de backup.",
    restoreConfirmation:
      "A restauração poderá substituir os dados atuais do sistema. Deseja continuar?",
    restoreSuccess: "Backup restaurado com sucesso!",
    restoreError: "Não foi possível restaurar o backup.",
    backupUnavailable: "O serviço de backup ainda não está disponível.",
    backupSuccess: "Backup gerado e salvo com sucesso!",
    backupError: "Não foi possível gerar ou salvar o backup.",
  },
  loading: "Carregando configurações...",
  administration: "Administração",
  title: "Configurações do sistema",
  description: "Gerencie os backups e a segurança de acesso ao sistema.",
  automaticBackup: "Backup automático",
  automaticBackupDescription:
    "Configure a execução e a frequência dos backups. Os arquivos automáticos são salvos na pasta local de dados do aplicativo.",
  active: "Ativo",
  executionInterval: "Intervalo de execução",
  repeatEveryHours: "Repetir a cada (horas)",
  chooseInterval: "Escolha um intervalo entre 1 e 12 horas.",
  fixedTime: "Horário fixo",
  executionHour: "Hora de execução (0 a 23)",
  twentyFourHourFormat:
    "Utilize o formato de 24 horas, por exemplo, 22 para 22h.",
  security: "Segurança e autenticação",
  tokenValidity: "Defina por quanto tempo o token de acesso será válido.",
  expirationTime: "Tempo de expiração",
  timeUnit: "Unidade de tempo",
  selectUnit: "Selecione a unidade",
  tokenExpiresAfter: "O token expirará após",
  tokenChangesNote:
    "A alteração se aplica aos tokens emitidos após a atualização da configuração.",
  manualExecution: "Execução manual",
  manualExecutionDescription:
    "Consulte o registro do último backup e gere um novo arquivo.",
  lastBackup: "Último backup",
  noBackup: "Nenhum backup registrado",
  generatingBackup: "Gerando backup...",
  backupNow: "Fazer backup agora",
  restoreBackup: "Restaurar backup",
  restoreDescription: "Selecione um arquivo JSON para carregar os dados no sistema.",
  backupFile: "Arquivo de backup",
  restoringBackup: "Restaurando backup...",
  restoreWarning:
    "Atenção: a restauração pode substituir os dados atuais. Confirme que selecionou o arquivo correto antes de continuar.",
  saving: "Salvando...",
  saveSettings: "Salvar configurações",
  units: {
    MINUTES: "minuto(s)",
    HOURS: "hora(s)",
    DAYS: "dia(s)",
  },
};
