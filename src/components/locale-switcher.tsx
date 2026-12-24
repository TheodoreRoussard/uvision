"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("localeSwitcher");

  return (
    <nav aria-label={t("label")} className="flex items-center gap-1">
      {routing.locales.map((targetLocale) => {
        const isActive = targetLocale === locale;

        return (
          <Link
            key={targetLocale}
            href={pathname}
            locale={targetLocale}
            aria-current={isActive ? "page" : undefined}
            aria-label={t(`${targetLocale}Label`)}
            className={
              isActive
                ? "rounded border border-neutral-900 px-2.5 py-1 text-xs font-semibold text-neutral-900"
                : "rounded border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:border-neutral-400 hover:text-neutral-900"
            }
          >
            {t(targetLocale)}
          </Link>
        );
      })}
    </nav>
  );
}
