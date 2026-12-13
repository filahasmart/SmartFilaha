"use client";

import { useLang, type TKey } from "../lib/i18n";

export default function ComingSoon({ titleKey }: { titleKey: TKey }) {
  const { t } = useLang();

  return (
    <div className="rounded-3xl border border-[#d8e6e0] bg-white p-10 text-center shadow-sm">
      <h1 className="text-2xl font-bold text-[#075340]">{t(titleKey)}</h1>
      <p className="mt-2 text-[#607a74]">{t("coming_soon")}</p>
    </div>
  );
}