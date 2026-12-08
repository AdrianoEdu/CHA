// Copyright (c) 2026-12-08
// Contabilidade H. Alvarenga LTDA
// Developed by Adriano Trentin Jr.
// All rights reserved.

import { i18n } from "@/app/web/constants/i18n";

export default function HomePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">{i18n["Pt-Br"].Screen.Home.title}</h1>
      <p>{i18n["Pt-Br"].Screen.Home.welcome}</p>
    </div>
  );
}
