// Copyright (c) 2026-08-13
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import { BodyPage } from "@/app/web/components/bodypage/bodypage";
import Button from "@/app/web/components/button/button";
import { Footer } from "@/app/web/components/footer/footer";
import { Header } from "@/app/web/components/header/header";
import Input, { InputType } from "@/app/web/components/input/input";
import { Toggle } from "@/app/web/components/toggle/toggle";
import { i18n } from "@/app/web/constants/i18n";
import { Regex } from "@/app/web/constants/regex";
import { CreateCustomerDto } from "@/app/web/dto/customer.dto";
import useCustomers from "@/app/web/hook/customer";
import { customerService } from "@/app/web/services/customerService/customerService";
import { validateCustomerForm } from "@/app/web/utils/customer/customer";
import { validateIsNan } from "@/app/web/utils/validateParameters";
import { JSX, useState } from "react";
import { toast } from "react-toastify";

const defaultCustomer = {
  code: "",
  name: "",
  phone: "",
  email: "",
  address: "",
  numberId: 0,
};

const { Table, label: labelKey, register, messages } = i18n["Pt-Br"].Screen.CustomerScreen;
const { Generic } = i18n["Pt-Br"].Components.Modal;

export default function RegisterCustomer(): JSX.Element {
  const [status, setStatus] = useState(true);
  const [disable, setDisable] = useState(false);
  const [customer, setCustomer] = useState<CreateCustomerDto>(defaultCustomer);

  const { refetchCustomers } = useCustomers();

  const { inputType, label, regex, maxLength } = {
    maxLength: status ? 18 : 14,
    label: status ? labelKey.CNPJ : labelKey.CPF,
    regex: status ? Regex.onlyCNPJ : Regex.onlyCPF,
    inputType: status ? InputType.Cnpj : InputType.CPF,
  };

  const formStatus = validateCustomerForm({ customer, maxLength });

  const handleRegisterCustomer = async (): Promise<void> => {
    try {
      await customerService.create(customer);
      toast.success(messages.createSuccess);
      setCustomer(defaultCustomer);
    } catch (error) {
      toast.error(messages.createError);
    }
    finally {
      await refetchCustomers();
    }
  };

  const handleSetCustomer = (data: Partial<CreateCustomerDto>): void => {
    setCustomer((prev) => ({ ...prev, ...data }));
  };

  const handleIsRegexError = (status: boolean) => setDisable(status);

  const handleSetStatus = (status: boolean): void => {
    setStatus(status);
    handleSetCustomer({ code: "" });
  };

  return (
    <div>
      <Header title={register.title} />

      <BodyPage>
        <Toggle
          value={status}
          onChange={handleSetStatus}
          title={register.legalEntity}
        />

        <Input
          value={customer?.name}
          label={labelKey.customerName}
          onChange={(e) => handleSetCustomer({ name: e.target.value })}
        />

        <Input
          maxLength={10}
          label={labelKey.customerCode}
          value={customer?.numberId}
          onRegexError={handleIsRegexError}
          onChange={(e) =>
            handleSetCustomer({
              numberId: validateIsNan(Number(e.target.value)),
            })
          }
        />

        <Input
          label={label}
          regex={regex}
          className="flex-1"
          maxLength={maxLength}
          inputType={inputType}
          value={customer?.code}
          regexMessageError={i18n["Pt-Br"].REGEX_i18N.generic}
          onChange={(e) => handleSetCustomer({ code: e.target.value })}
        />

        <Input
          label={labelKey.phone}
          value={customer.phone}
          regex={Regex.onlyNumbers}
          inputType={InputType.Phone}
          regexMessageError={i18n["Pt-Br"].REGEX_i18N.phoneRegex}
          onRegexError={handleIsRegexError}
          onValueChange={(value: any) => handleSetCustomer({ phone: value })}
        />

        <Input
          value={customer.email}
          regex={Regex.onlyEmail}
          label={labelKey.email}
          inputType={InputType.Email}
          onRegexError={handleIsRegexError}
          regexMessageError={i18n["Pt-Br"].REGEX_i18N.email}
          onValueChange={(value: any) => handleSetCustomer({ email: value })}
        />

        <Input
          className="flex-1"
          value={customer.address}
          label={labelKey.address}
          onChange={(e) => handleSetCustomer({ address: e.target.value })}
        />

        <Footer>
          <Button
            text={Generic.register}
            onClick={handleRegisterCustomer}
            disabled={disable || !formStatus}
          />
        </Footer>
      </BodyPage>
    </div>
  );
}
