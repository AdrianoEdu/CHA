"use client";

import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./AuthProvider";
import { ModalProvider } from "./ModalProvider";
import { QuickCreateProvider } from "./QuickCreateProvider";

export function WebProviders({ children }: { children: React.ReactNode }) {
  return (
    <QuickCreateProvider>
      <ModalProvider>
        <AuthProvider>
          {children}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </AuthProvider>
      </ModalProvider>
    </QuickCreateProvider>
  );
}
