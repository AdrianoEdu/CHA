// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import cron from "node-cron";
import { configSystemService } from "./config-system.service";

const TIME_ZONE = "America/Sao_Paulo";

let started = false;
let running = false;
let warnedAboutConflictingSchedule = false;

function getScheduleParts(date: Date): { dateKey: string; hour: number } {
  const parts = new Map(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map(({ type, value }) => [type, value]),
  );
  const year = parts.get("year");
  const month = parts.get("month");
  const day = parts.get("day");
  const hour = parts.get("hour");

  if (!year || !month || !day || !hour) {
    throw new Error("Não foi possível determinar o horário local do backup.");
  }

  return {
    dateKey: `${year}-${month}-${day}`,
    hour: Number(hour),
  };
}

async function processScheduledBackup(): Promise<void> {
  if (running) return;

  running = true;

  try {
    const config = await configSystemService.getBackupSchedule();
    if (!config?.enabled) return;

    const intervalHours = config.intervalHours;
    const runAtHour = config.runAtHour;

    if (
      intervalHours != null &&
      runAtHour != null &&
      !warnedAboutConflictingSchedule
    ) {
      warnedAboutConflictingSchedule = true;
      console.warn(
        "[Backup Cron] Intervalo e horário fixo estão configurados. O intervalo terá prioridade até as configurações serem salvas novamente.",
      );
    }

    const now = new Date();
    let isDue = false;

    if (intervalHours != null) {
      if (!Number.isInteger(intervalHours) || intervalHours < 1 || intervalHours > 12) {
        throw new Error("Intervalo do backup automático fora do limite permitido.");
      }

      isDue =
        !config.lastBackupAt ||
        now.getTime() - config.lastBackupAt.getTime() >=
          intervalHours * 60 * 60 * 1000;
    } else if (runAtHour != null) {
      if (!Number.isInteger(runAtHour) || runAtHour < 0 || runAtHour > 23) {
        throw new Error("Horário do backup automático fora do limite permitido.");
      }

      const currentParts = getScheduleParts(now);
      const lastBackupDate = config.lastBackupAt
        ? getScheduleParts(config.lastBackupAt).dateKey
        : undefined;

      isDue =
        currentParts.hour >= runAtHour &&
        lastBackupDate !== currentParts.dateKey;
    } else {
      throw new Error(
        "O backup automático está ativo, mas não há intervalo ou horário configurado.",
      );
    }

    if (!isDue) return;

    const { backupPath, createdAt } =
      await configSystemService.createScheduledBackup();

    console.log(
      `[Backup Cron] Backup criado em ${backupPath} às ${createdAt.toISOString()}.`,
    );
  } catch (error) {
    console.error("[Backup Cron] Erro ao gerar backup agendado:", error);
  } finally {
    running = false;
  }
}

export function startConfigSystemBackupCron(): void {
  if (started) return;

  started = true;
  void processScheduledBackup();

  cron.schedule(
    "* * * * *",
    async () => {
      await processScheduledBackup();
    },
    { timezone: TIME_ZONE },
  );

  console.log(
    "[Backup Cron] Verificando o agendamento de backups a cada minuto.",
  );
}
