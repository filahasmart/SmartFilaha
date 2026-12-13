"use client";

import { ReactNode, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Globe,
  House,
  LogOut,
  MessageSquare,
  Newspaper,
  Search,
  Shield,
  ShoppingBag,
  UserRound,
  MapPinned,
  Image as ImageIcon,
  BookOpen,
  Activity,
  Sprout,
} from "lucide-react";
import { logout, me, type User } from "../../lib/api";
import { LANGUAGES, useLang, type TKey } from "../../lib/i18n";
import { UserContext } from "../../lib/user-context";

const NAV: {
  href: string;
  key: TKey;
  icon: ReactNode;
  mobile?: boolean;
  adminOnly?: boolean;
}[] = [
  {
    href: "/dashboard",
    key: "nav_home",
    icon: <House size={20} />,
    mobile: true,
  },
  {
    href: "/cartography",
    key: "nav_map",
    icon: <MapPinned size={20} />,
  },
  {
    href: "/analysis",
    key: "nav_analysis",
    icon: <ImageIcon size={20} />,
    mobile: true,
  },
  {
    href: "/publications",
    key: "nav_publications",
    icon: <Newspaper size={20} />,
    mobile: true,
  },
  {
    href: "/products",
    key: "nav_products",
    icon: <ShoppingBag size={20} />,
  },
  {
    href: "/documentation",
    key: "nav_documentation",
    icon: <BookOpen size={20} />,
  },
  {
    href: "/sensors",
    key: "nav_sensors",
    icon: <Activity size={20} />,
    mobile: true,
  },
  {
    href: "/images",
    key: "nav_images",
    icon: <ImageIcon size={20} />,
  },
  {
    href: "/messages",
    key: "nav_messages",
    icon: <MessageSquare size={20} />,
    mobile: true,
  },
  {
    href: "/chat",
    key: "nav_chat",
    icon: <Bot size={20} />,
    mobile: true,
  },
  {
    href: "/profile",
    key: "nav_profile",
    icon: <UserRound size={20} />,
  },
  {
    href: "/admin",
    key: "nav_admin",
    icon: <Shield size={20} />,
    adminOnly: true,
  },
];

function LangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-[#d8e6e0] bg-white px-3 py-2 text-sm font-medium text-[#174f43] shadow-sm"
      >
        <Globe size={16} />
        {current.label}
      </button>

      {open && (
        <div className="absolute end-0 z-40 mt-2 w-40 overflow-hidden rounded-2xl border border-[#d8e6e0] bg-white shadow-xl">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className={`block w-full px-4 py-2.5 text-start text-sm hover:bg-[#eef8f4] ${
                l.code === lang ? "font-bold text-[#087d54]" : "text-[#174f43]"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useLang();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    me(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem("token");
        router.replace("/login");
      });
  }, [router]);

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    if (token) await logout(token).catch(() => {});
    localStorage.removeItem("token");
    router.replace("/login");
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7f2] text-[#075340]">
        {t("loading")}
      </div>
    );
  }

  const items = NAV.filter((i) => !i.adminOnly || user.role === "admin");
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <UserContext.Provider value={user}>
      <div className="min-h-screen bg-[#f5f7f2]">
        {/* SIDEBAR (PC) */}
        <aside className="fixed inset-y-0 start-0 z-30 hidden w-64 flex-col bg-gradient-to-b from-[#0b3d2e] to-[#07281f] p-5 text-white lg:flex">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white">
              <Image
                src="/images/login/logof.png"
                alt="Smart Filaha"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
            </div>
            <div>
              <p className="text-lg font-bold leading-5">Smart Filaha</p>
              <p className="text-[11px] text-white/70">{t("tagline")}</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1">
            {items.map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-medium transition ${
                  isActive(i.href)
                    ? "bg-[#1f7a4f] text-white shadow"
                    : "text-white/80 hover:bg-white/10"
                }`}
              >
                {i.icon}
                {t(i.key)}
              </Link>
            ))}
          </nav>

          <div className="mt-4 rounded-2xl bg-white/10 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1f7a4f] font-bold uppercase">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-white/60">{user.role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/15 py-2.5 text-sm font-semibold hover:bg-white/25"
            >
              <LogOut size={16} />
              {t("logout")}
            </button>
          </div>
        </aside>

        {/* MAIN */}
        <div className="lg:ps-64">
          {/* TOPBAR */}
          <header className="sticky top-0 z-20 flex items-center gap-3 bg-[#f5f7f2]/90 px-4 py-3 backdrop-blur lg:px-8">
            <div className="flex items-center gap-2 lg:hidden">
              <Image
                src="/images/login/logof.png"
                alt="Smart Filaha"
                width={34}
                height={34}
                className="h-[34px] w-[34px] object-contain"
              />
              <span className="font-bold text-[#075340]">Smart Filaha</span>
            </div>

            <div className="relative hidden max-w-xl flex-1 lg:block">
              <Search
                size={18}
                className="absolute start-4 top-1/2 -translate-y-1/2 text-[#66817a]"
              />
              <input
                type="search"
                placeholder={t("search")}
                className="h-11 w-full rounded-full border border-[#d8e6e0] bg-white ps-11 pe-4 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]"
              />
            </div>

            <div className="ms-auto flex items-center gap-3">
              <LangSwitcher />

              {/* PROFIL (téléphone) */}
              <Link
                href="/profile"
                aria-label={t("nav_profile")}
                className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#087d54] to-[#0b5c3f] text-base font-bold uppercase text-white shadow-md ring-2 ring-offset-2 ring-offset-[#f5f7f2] transition active:scale-95 sm:hidden ${
                  isActive("/profile") ? "ring-[#087d54]" : "ring-transparent"
                }`}
              >
                {user.name.charAt(0)}
              </Link>

              {/* PROFIL (PC / tablette) */}
              <div className="hidden items-center gap-2 sm:flex">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#087d54] font-bold uppercase text-white">
                  {user.name.charAt(0)}
                </div>
                <div className="leading-4">
                  <p className="text-sm font-semibold text-[#075340]">{user.name}</p>
                  <p className="text-xs text-[#607a74]">{user.role}</p>
                </div>
              </div>
            </div>
          </header>

          <main className="p-4 pb-28 lg:p-8 lg:pb-8">{children}</main>
        </div>

        {/* BOTTOM NAV (téléphone) */}
        <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[#d8e6e0] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          {items
            .filter((i) => i.mobile)
            .map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                  isActive(i.href) ? "text-[#087d54]" : "text-[#78908a]"
                }`}
              >
                {i.icon}
                <span className="max-w-full truncate px-1">{t(i.key)}</span>
              </Link>
            ))}
        </nav>
      </div>
    </UserContext.Provider>
  );
}