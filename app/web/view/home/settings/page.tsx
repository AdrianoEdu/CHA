// Copyright (c) 2026-04-03
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { SystemConfigDto } from "@/app/web/dto/config-system.dto";
import { configSystemService } from "@/app/web/services/configSystemService/configSystemService";
import { useEffect, useState } from "react";
import Input, { InputType } from "@/app/web/components/input/input";
import ComboBox from "@/app/web/components/combobox/combobox";
import {
  CalendarIcon,
  ClockIcon,
  PlayIcon,
  SaveIcon,
  SettingsIcon,
} from "@/app/web/icons";
import { LuDatabaseBackup } from "react-icons/lu";
import { BsShieldCheck } from "react-icons/bs";
import { toast } from "react-toastify";
import { i18n } from "@/app/web/constants/i18n";

type TokenExpirationUnit = "MINUTES" | "HOURS" | "DAYS";

type SelectOption = {
  label: string;
  value: TokenExpirationUnit;
};

const SettingsKey = i18n["Pt-Br"].Screen.Settings;

const tokenExpirationOptions: SelectOption[] = [
  { label: SettingsKey.units.MINUTES, value: "MINUTES" },
  { label: SettingsKey.units.HOURS, value: "HOURS" },
  { label: SettingsKey.units.DAYS, value: "DAYS" },
];

function validateIntervalHours(value: unknown) {
  if (value === "" || value === undefined || value === null) {
    return { valid: true, value: undefined };
  }

  const num = Number(value);

  if (!Number.isInteger(num) || num < 1 || num > 12) {
    return {
      valid: false,
      message: SettingsKey.validation.intervalHours,
    };
  }

  return { valid: true, value: num };
}

function validateRunHour(value: unknown) {
  if (value === "" || value === undefined || value === null) {
    return { valid: true, value: undefined };
  }

  const num = Number(value);

  if (!Number.isInteger(num) || num < 0 || num > 23) {
    return {
      valid: false,
      message: SettingsKey.validation.runHour,
    };
  }

  return { valid: true, value: num };
}

function validateTokenExpiration(value: unknown) {
  if (value === "" || value === undefined || value === null) {
    return {
      valid: false,
      message: SettingsKey.validation.expirationRequired,
    };
  }

  const num = Number(value);

  if (!Number.isInteger(num) || num < 1 || num > 365) {
    return {
      valid: false,
      message: SettingsKey.validation.expirationRange,
    };
  }

  return { valid: true, value: num };
}

export default function SystemConfigPage() {
  const [config, setConfig] = useState<SystemConfigDto>({
    enabled: true,
    tokenExpirationValue: 2,
    tokenExpirationUnit: "HOURS",
  } as SystemConfigDto);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [error, setError] = useState("");

  const [backupFile, setBackupFile] = useState<File | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const [systemConfig] = await configSystemService.get();

        if (systemConfig) {
          const intervalHours = systemConfig.intervalHours ?? null;

          setConfig((prev) => ({
            ...prev,
            ...systemConfig,
            intervalHours,
            runAtHour:
              intervalHours != null
                ? null
                : systemConfig.runAtHour ?? null,
            tokenExpirationValue: systemConfig.tokenExpirationValue ?? 2,
            tokenExpirationUnit: systemConfig.tokenExpirationUnit ?? "HOURS",
          }));
        }
      } catch {
        setError(SettingsKey.messages.loadError);
      } finally {
        setLoading(false);
      }
    };

    void loadConfig();
  }, []);

  const updateConfig = (values: Partial<SystemConfigDto>) => {
    setConfig((prev) => ({
      ...prev,
      ...values,
    }));
  };

  const handleSave = async () => {
    setError("");

    const interval = validateIntervalHours(config.intervalHours);
    const hour = validateRunHour(config.runAtHour);
    const expiration = validateTokenExpiration(config.tokenExpirationValue);

    if (!config.enabled) {
      if (!expiration.valid) {
        setError(expiration.message ?? "");
        return;
      }
    } else {
      if (!interval.valid) {
        setError(interval.message ?? "");
        return;
      }

      if (!hour.valid) {
        setError(hour.message ?? "");
        return;
      }

      if (!expiration.valid) {
        setError(expiration.message ?? "");
        return;
      }

      if (config.intervalHours != null && config.runAtHour != null) {
        setError(SettingsKey.validation.chooseIntervalOrFixedTime);
        return;
      }

      if (config.intervalHours == null && config.runAtHour == null) {
        setError(SettingsKey.validation.requireIntervalOrFixedTime);
        return;
      }
    }

    if (
      !tokenExpirationOptions.some(
        (option) => option.value === config.tokenExpirationUnit,
      )
    ) {
      setError(SettingsKey.validation.invalidTimeUnit);
      return;
    }

    setSaving(true);

    try {
      await configSystemService.update(config);
      toast.success(SettingsKey.messages.saveSuccess);
    } catch {
      setError(SettingsKey.messages.saveError);
      toast.error(SettingsKey.messages.saveError);
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreBackup = async (): Promise<void> => {
    if (!backupFile) {
      toast.error(SettingsKey.messages.selectBackup);
      return;
    }

    const confirmed = window.confirm(
      SettingsKey.messages.restoreConfirmation,
    );

    if (!confirmed) return;

    setRestoringBackup(true);
    setError("");

    try {
      await configSystemService.restoreBackup(backupFile);

      toast.success(SettingsKey.messages.restoreSuccess);
      setBackupFile(null);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : SettingsKey.messages.restoreError;

      setError(message);
      toast.error(message);
    } finally {
      setRestoringBackup(false);
    }
  };

  const handleBackupNow = async (): Promise<void> => {
    setError("");

    if (!configSystemService.createBackup) {
      const message = SettingsKey.messages.backupUnavailable;
      setError(message);
      toast.error(message);
      return;
    }

    setCreatingBackup(true);

    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const suggestedName = `backup-${timestamp}.json`;
      const pickerWindow = window as Window & {
        showSaveFilePicker?: (options: {
          suggestedName: string;
          types: Array<{
            description: string;
            accept: Record<string, string[]>;
          }>;
        }) => Promise<FileSystemFileHandle>;
      };

      if (pickerWindow.showSaveFilePicker) {
        const fileHandle = await pickerWindow.showSaveFilePicker({
          suggestedName,
          types: [
            {
              description: "Backup Contabilidade",
              accept: {
                "application/json": [".json"],
              },
            },
          ],
        });

        const backup = await configSystemService.createBackup();
        const writable = await fileHandle.createWritable();

        await writable.write(backup);
        await writable.close();
      } else {
        const backup = await configSystemService.createBackup();
        const url = URL.createObjectURL(backup);
        const link = document.createElement("a");

        link.href = url;
        link.download = suggestedName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }

      setConfig((prev) => ({
        ...prev,
        lastBackupAt: new Date().toISOString(),
      }));
      toast.success(SettingsKey.messages.backupSuccess);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : SettingsKey.messages.backupError;
      setError(message);
      toast.error(message);
    } finally {
      setCreatingBackup(false);
    }
  };

  const expirationUnitLabel = {
    MINUTES: SettingsKey.units.MINUTES,
    HOURS: SettingsKey.units.HOURS,
    DAYS: SettingsKey.units.DAYS,
  }[config.tokenExpirationUnit];

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
          {SettingsKey.loading}
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-7 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-700">
            <SettingsIcon />
            {SettingsKey.administration}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            {SettingsKey.title}
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            {SettingsKey.description}
          </p>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-start gap-4 border-b border-gray-100 px-5 py-5 sm:px-6">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <LuDatabaseBackup />
          </div>

          <div className="flex-1">
            <h2 className="font-semibold text-gray-900">{SettingsKey.automaticBackup}</h2>
            <p className="mt-1 text-sm text-gray-500">
              {SettingsKey.automaticBackupDescription}
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(event) =>
                updateConfig({ enabled: event.target.checked })
              }
              className="h-4 w-4 rounded border-gray-300 accent-blue-600"
            />
            {SettingsKey.active}
          </label>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div className="rounded-xl border border-gray-200 p-4">
            <div className="mb-3 flex items-center gap-2 text-gray-700">
              <ClockIcon />
              <h3 className="font-medium">{SettingsKey.executionInterval}</h3>
            </div>

            <Input
              label={SettingsKey.repeatEveryHours}
              inputType={InputType.Number}
              min={1}
              max={12}
              value={config.intervalHours ?? ""}
              disabled={!config.enabled || config.runAtHour != null}
              onValueChange={(value) => {
                if (value === "") {
                  updateConfig({ intervalHours: null });
                  return;
                }

                const result = validateIntervalHours(value);

                if (result.valid) {
                  updateConfig({
                    intervalHours: result.value ?? null,
                    runAtHour: null,
                  });
                }
              }}
            />

            <p className="mt-2 text-xs text-gray-500">
              {SettingsKey.chooseInterval}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 p-4">
            <div className="mb-3 flex items-center gap-2 text-gray-700">
              <CalendarIcon />
              <h3 className="font-medium">{SettingsKey.fixedTime}</h3>
            </div>

            <Input
              label={SettingsKey.executionHour}
              inputType={InputType.Number}
              min={0}
              max={23}
              value={config.runAtHour ?? ""}
              disabled={!config.enabled || config.intervalHours != null}
              onValueChange={(value) => {
                if (value === "") {
                  updateConfig({ runAtHour: null });
                  return;
                }

                const result = validateRunHour(value);

                if (result.valid) {
                  updateConfig({
                    runAtHour: result.value ?? null,
                    intervalHours: null,
                  });
                }
              }}
            />

            <p className="mt-2 text-xs text-gray-500">
              {SettingsKey.twentyFourHourFormat}
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-start gap-4 border-b border-gray-100 px-5 py-5 sm:px-6">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <BsShieldCheck size={23} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              {SettingsKey.security}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {SettingsKey.tokenValidity}
            </p>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={SettingsKey.expirationTime}
              inputType={InputType.Number}
              min={1}
              max={365}
              value={config.tokenExpirationValue ?? ""}
              onValueChange={(value) =>
                updateConfig({
                  tokenExpirationValue:
                    value === "" ? undefined : Number(value),
                } as Partial<SystemConfigDto>)
              }
            />

            <div>
              <ComboBox<SelectOption>
                label={SettingsKey.timeUnit}
                options={tokenExpirationOptions}
                selected={
                  tokenExpirationOptions.find(
                    (option) => option.value === config.tokenExpirationUnit,
                  ) ?? tokenExpirationOptions[1]
                }
                valueKey="value"
                labelKey="label"
                onSelectOption={(option) => {
                  if (option) {
                    updateConfig({
                      tokenExpirationUnit: option.value,
                    } as Partial<SystemConfigDto>);
                  }
                }}
                placeholder={SettingsKey.selectUnit}
              />
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
            <ClockIcon className="mt-0.5 shrink-0 text-gray-500" />

            <div>
              <p className="text-sm font-medium text-gray-800">
                Validade configurada
              </p>
              <p className="mt-1 text-sm text-gray-600">
                {SettingsKey.tokenExpiresAfter}{" "}
                <strong>
                  {config.tokenExpirationValue || 0} {expirationUnitLabel}
                </strong>
                .
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {SettingsKey.tokenChangesNote}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-start gap-4 border-b border-gray-100 px-5 py-5 sm:px-6">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
            <LuDatabaseBackup size={23} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">{SettingsKey.manualExecution}</h2>
            <p className="mt-1 text-sm text-gray-500">
              {SettingsKey.manualExecutionDescription}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-sm text-gray-500">{SettingsKey.lastBackup}</p>
            <p className="mt-1 font-medium text-gray-900">
              {config.lastBackupAt
                ? new Date(config.lastBackupAt).toLocaleString("pt-BR")
                : SettingsKey.noBackup}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBackupNow}
            disabled={creatingBackup}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {creatingBackup ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
            ) : (
              <PlayIcon />
            )}
            {creatingBackup ? SettingsKey.generatingBackup : SettingsKey.backupNow}
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-start gap-4 border-b border-gray-100 px-5 py-5 sm:px-6">
          <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
            <LuDatabaseBackup size={23} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">{SettingsKey.restoreBackup}</h2>
            <p className="mt-1 text-sm text-gray-500">
              {SettingsKey.restoreDescription}
            </p>
          </div>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <label
              htmlFor="backup-file"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              {SettingsKey.backupFile}
            </label>

            <input
              id="backup-file"
              type="file"
              accept=".json,application/json"
              disabled={restoringBackup}
              onChange={(event) =>
                setBackupFile(event.target.files?.[0] ?? null)
              }
              className="block w-full rounded-xl border border-gray-300 p-3 text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:font-medium hover:file:bg-gray-200 disabled:opacity-60"
            />
          </div>

          {backupFile && (
            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
              <LuDatabaseBackup className="shrink-0 text-gray-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-800">
                  {backupFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  {(backupFile.size / 1024).toFixed(2)} KB
                </p>
              </div>
              <button
                type="button"
                disabled={restoringBackup}
                onClick={() => setBackupFile(null)}
                className="text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-50"
              >
                {i18n["Pt-Br"].Components.Modal.Generic.remove}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleRestoreBackup}
            disabled={!backupFile || restoringBackup}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {restoringBackup ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-amber-200 border-t-white" />
            ) : (
              <LuDatabaseBackup size={18} />
            )}
            {restoringBackup ? SettingsKey.restoringBackup : SettingsKey.restoreBackup}
          </button>

          <p className="text-xs leading-5 text-gray-500">
            {SettingsKey.restoreWarning}
          </p>
        </div>
      </section>

      <footer className="flex justify-end border-t border-gray-200 pt-5">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <SaveIcon />
          {saving ? SettingsKey.saving : SettingsKey.saveSettings}
        </button>
      </footer>
    </main>
  );
}
