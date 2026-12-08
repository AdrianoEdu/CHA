// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { useState, JSX } from "react";
import Input, { InputType } from "../../input/input";
import Button, { ButtonStatusEnum } from "../../button/button";
import { AddIcon, DeleteIcon } from "@/app/web/icons";
import { GetBankDto } from "@/app/web/dto/bank.dto";
import { i18n } from "@/app/web/constants/i18n";

interface BankModalProps {
  data?: GetBankDto;
  isEdit?: boolean;
  onClose: () => void;
  onSubmit: (data: GetBankDto, isEdit?: boolean) => void;
}

const { fields, title } = i18n['Pt-Br'].Components.Modal.UpsertBank;
const { cancel, update, register } = i18n['Pt-Br'].Components.Modal.Generic;


export default function BankModal({
  data,
  onClose,
  onSubmit,
  isEdit = false,
}: Readonly<BankModalProps>): JSX.Element {
  const [name, setName] = useState(data?.name ?? "");
  const [agencyInput, setAgencyInput] = useState("");
  const [agencies, setAgencies] = useState<string[]>(data?.agencies ?? []);

  function handleAddAgency() {
    if (!agencyInput) return;

    if (!agencies.includes(agencyInput)) {
      setAgencies([...agencies, agencyInput]);
    }

    setAgencyInput("");
  }

  function handleRemoveAgency(agency: string) {
    setAgencies(agencies.filter((a) => a !== agency));
  }

  function handleSubmit() {
    onSubmit(
      {
        name,
        agencies,
        id: data?.id ?? "",
        createdAt: data?.createdAt ?? new Date(),
      },
      isEdit,
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
      <div className="bg-white rounded-xl shadow-lg w-125 p-6 space-y-6">
        <h2 className="text-lg font-semibold">
          {isEdit ? title.edit : title.create}
        </h2>

        <Input
          name={fields.name}
          value={name}
          disabled={isEdit}
          onChange={(e: any) => setName(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <div>
            <Input
              name={fields.agency}
              value={agencyInput}
              inputType={InputType.Number}
              onChange={(e) => {
                const value = e.target.value;

                if (value === "" || Number(value) >= 0) {
                  setAgencyInput(value);
                }
              }}
            />
          </div>

          <Button
            icon={<AddIcon />}
            onClick={handleAddAgency}
            className="h-10.5 px-3 flex items-center justify-center"
            status={isEdit ? ButtonStatusEnum.CONFIRM : ButtonStatusEnum.UPDATE}
          />
        </div>

        {agencies.length > 0 && (
          <div className="flex flex-wrap gap-2 p-4">
            {agencies.map((agency) => (
              <div
                key={agency}
                className="flex items-center gap-1 bg-gray-100 px-2 py-1 rounded text-sm"
              >
                <span>{agency}</span>

                <Button
                  icon={<DeleteIcon />}
                  className={"px-2 py-1"}
                  status={ButtonStatusEnum.CANCEL}
                  onClick={() => handleRemoveAgency(agency)}
                />
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button
            text={cancel}
            onClick={onClose}
            status={ButtonStatusEnum.CANCEL}
          />

          <Button
            onClick={handleSubmit}
            className={"px-4 py-2"}
            text={isEdit ? update : register}
            status={isEdit ? ButtonStatusEnum.UPDATE : ButtonStatusEnum.CONFIRM}
          />
        </div>
      </div>
    </div>
  );
}
