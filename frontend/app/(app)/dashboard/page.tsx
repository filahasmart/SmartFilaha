
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Sprout,
  MapPinned,
  Image as ImageIcon,
  AlertTriangle,
  Camera,
  Upload,
  BookOpen,
  Bot,
  ArrowRight,
  Leaf,
  Activity,
  Satellite,
  ScanSearch,
} from "lucide-react";
import { useUser } from "../../../lib/user-context";
import { useLang } from "../../../lib/i18n";

export default function DashboardPage() {
  const user = useUser();
  const { t, dir } = useLang();

  const stats = [
    {
      title: t("stats_parcels"),
      value: "—",
      detail: t("your_farms"),
      icon: MapPinned,
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      title: t("stats_images"),
      value: "—",
      detail: t("analyses_done"),
      icon: ImageIcon,
      color: "bg-sky-100 text-sky-700",
    },
    {
      title: t("stat_alerts"),
      value: "—",
      detail: t("to_check"),
      icon: AlertTriangle,
      color: "bg-amber-100 text-amber-700",
    },
    {
      title: t("stats_crops"),
      value: "—",
      detail: t("agricultural_activity"),
      icon: Sprout,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  const quickActions = [
    {
      title: t("take_photo"),
      description: t("analyze"),
      href: "/analysis",
      icon: Camera,
      primary: true,
    },
    {
      title: t("import_image"),
      description: t("hello_desc"),
      href: "/analysis",
      icon: Upload,
      primary: false,
    },
    {
      title: t("documentation"),
      description: t("documentation_desc"),
      href: "/documentation",
      icon: BookOpen,
      primary: false,
    },
    {
      title: t("nav_chat"),
      description: t("ask_ai"),
      href: "/chat",
      icon: Bot,
      primary: false,
    },
  ];

  return (
    <div dir={dir} className="mx-auto w-full max-w-[1600px] space-y-6">
      {/* HERO: image background */}
      <section
        className="relative isolate min-h-[310px] overflow-hidden rounded-[28px] bg-[#075340] bg-cover bg-center shadow-lg sm:min-h-[340px] lg:min-h-[365px]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(4,65,46,.96) 0%, rgba(4,90,61,.82) 48%, rgba(4,70,48,.18) 100%), url('/images/login/login-pc-phone.png')",
        }}
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#063c2d]/50 to-transparent" />

        <div className="flex min-h-[310px] items-center p-6 sm:min-h-[340px] sm:p-9 lg:min-h-[365px] lg:p-11">
          <div className="max-w-3xl text-white">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-emerald-50 backdrop-blur">
              <Leaf size={15} />
              SMART AGRICULTURE
            </div>

            <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              {t("welcome")} {user.name} 👋
            </h1>

            <h2 className="mt-4 text-lg font-bold sm:text-xl">
              {t("subtitle")}
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/90 sm:text-base">
              {t("description")}
            </p>

            <Link
              href="/analysis"
              className="mt-6 inline-flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-bold text-[#075340] shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50"
            >
              <Camera size={19} />
              {t("analyze")}
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        <div className="absolute bottom-5 end-5 hidden items-center gap-3 rounded-2xl border border-white/20 bg-[#063d2d]/70 p-4 text-white shadow-xl backdrop-blur-md sm:flex">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-emerald-700">
            <Sprout size={28} />
          </div>
          <div>
            <p className="text-xs text-white/75">{t("tagline")}</p>
            <p className="mt-1 text-lg font-extrabold">Smart Filaha</p>
            <p className="text-xs text-white/75">Intelligence agricole</p>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.title}
              className="rounded-2xl border border-[#e5ece6] bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${stat.color}`}>
                  <Icon size={22} />
                </div>
                <span className="rounded-full bg-[#f1f7f2] px-2.5 py-1 text-[10px] font-semibold text-[#648078]">
                  Smart Filaha
                </span>
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[#55716a]">
                {stat.title}
              </h3>
              <p className="mt-2 text-3xl font-extrabold text-[#075340]">
                {stat.value}
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs text-[#81948e]">
                <Activity size={14} className="text-emerald-600" />
                {stat.detail}
              </p>
            </article>
          );
        })}
      </section>

      {/* FARM MAP AND CROPS */}
      <section className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <article className="rounded-2xl border border-[#e5ece6] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-bold text-[#075340]">
              <MapPinned size={21} className="text-emerald-700" />
              {t("map_title")}
            </h2>
            <span className="text-xs text-[#82968e]">{t("map_preview")}</span>
          </div>

          <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-[#c8e5b7] p-5 sm:min-h-[285px]">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(#579a67 1px, transparent 1px)",
                backgroundSize: "14px 14px",
              }}
            />

            <div className="relative max-w-sm rounded-2xl border border-white/70 bg-white/95 p-6 text-center shadow-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <Satellite size={28} />
              </div>
              <h3 className="mt-4 font-bold text-[#075340]">
                {t("map_title")}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#688078]">
                {t("map_message")}
              </p>
              <Link
                href="/cartography"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                {t("configure")}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-[#e5ece6] bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold text-[#075340]">
              <Sprout size={21} className="text-emerald-700" />
              {t("crops_title")}
            </h2>
            <span className="text-xs text-[#82968e]">
              {t("coming_soon")}
            </span>
          </div>

          <div className="mt-4 flex min-h-[230px] flex-col items-center justify-center rounded-2xl bg-[#f3f9f3] p-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Sprout size={32} />
            </div>
            <h3 className="mt-4 font-bold text-[#075340]">
              {t("crops_title")}
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-[#71867e]">
              {t("crops_message")}
            </p>
            <Link
              href="/products"
              className="mt-4 inline-flex items-center gap-2 font-semibold text-emerald-700 hover:text-emerald-900"
            >
              {t("nav_products")}
              <ArrowRight size={16} />
            </Link>
          </div>
        </article>
      </section>

      {/* QUICK ACTIONS */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              href={action.href}
              className={`group flex min-h-[110px] items-center gap-4 rounded-2xl border p-4 transition hover:-translate-y-1 hover:shadow-lg ${
                action.primary
                  ? "border-emerald-800 bg-emerald-800 text-white"
                  : "border-[#e5ece6] bg-white text-[#075340] shadow-sm"
              }`}
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                  action.primary
                    ? "bg-white/15 text-white"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                <Icon size={24} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-bold">{action.title}</h3>
                <p
                  className={`mt-1 text-xs leading-5 ${
                    action.primary ? "text-white/75" : "text-[#81948e]"
                  }`}
                >
                  {action.description}
                </p>
              </div>
              <ArrowRight
                size={18}
                className="shrink-0 transition group-hover:translate-x-1"
              />
            </Link>
          );
        })}
      </section>

      {/* BRAND IMAGE */}
      <section className="overflow-hidden rounded-2xl border border-[#e5ece6] bg-white shadow-sm">
        <div className="flex items-center gap-3 p-4 sm:p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <ScanSearch size={23} />
          </div>
          <div>
            <h2 className="font-bold text-[#075340]">Smart Filaha</h2>
            <p className="text-sm text-[#81948e]">{t("tagline")}</p>
          </div>
        </div>

        <div className="relative h-48 w-full sm:h-64 lg:h-80">
          <Image
            src="/images/login/login-pc-phone.png"
            alt="Smart Filaha sur ordinateur et téléphone"
            fill
            sizes="(max-width: 768px) 100vw, 1400px"
            className="object-cover object-center"
          />
        </div>

        <p className="p-4 text-center text-xs text-[#81948e]">
          {t("footer")}
        </p>
      </section>
    </div>
  );
}