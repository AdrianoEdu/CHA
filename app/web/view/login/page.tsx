// Copyright (c) 2026-02-16
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

"use client";

import Image from "next/image";
import Input, { InputType } from "../../components/input/input";
import Button from "../../components/button/button";
import { useRef, useState } from "react";
import { useAuth } from "../../providers/AuthProvider";
import { i18n } from "../../constants/i18n";

const { Input: InputText, button, loadingButton, loadingMessage } =
  i18n["Pt-Br"].Screen.Login;

export default function Login() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const { auth } = useAuth();

  const onHandlerAuth = async (): Promise<void> => {
    if (isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      await auth(login, password);
      clearFields();
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const clearFields = (): void => {
    setLogin("");
    setPassword("");
  };

  return (
    <div className="flex-row min-h-screen flex items-center justify-center bg-blue-default">
      <div className="flex bg-off-white w-200 border-2 border-black rounded-2xl overflow-hidden justify-around">
        <div className="flex items-center justify-center p-6">
          <Image
            src={"/images/logo.jpeg"}
            alt="Logo"
            width={200}
            height={200}
            className="rounded-xl"
          />
        </div>

        <div className="flex flex-col justify-center gap-4 p-8 bg-transparent">
          <Input
            name={InputText.labelUser}
            value={login}
            disabled={isSubmitting}
            onChange={(e) => setLogin(e.target.value)}
          />

          <Input
            value={password}
            name={InputText.labelPassword}
            inputType={InputType.Password}
            disabled={isSubmitting}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div className="self-end pr-4">
            <Button
              onPress={onHandlerAuth}
              text={isSubmitting ? loadingButton : button}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            />
          </div>
        </div>
      </div>

      {isSubmitting && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-loading-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white px-8 py-9 text-center shadow-2xl">
            <div
              aria-hidden="true"
              className="mx-auto mb-5 h-14 w-14 animate-spin rounded-full border-4 border-blue-100 border-t-blue-default"
            />
            <h2
              id="login-loading-title"
              className="mb-2 text-lg font-semibold text-gray-900"
            >
              {loadingButton}
            </h2>
            <p className="text-sm text-gray-600">{loadingMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
