"use client";

import { FormEvent, ReactNode, useState } from "react";
import Image from "next/image";
import { login, register } from "../../lib/api";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Globe,
  Leaf,
  LockKeyhole,
  Mail,
  Radio,
  Sprout,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter(); 

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isRegister) {
        const res = await register({
          name: form.name,
          email: form.email,
          password: form.password,
          password_confirmation: form.password,
          role: "user",
        });
        if (res.token) {
          localStorage.setItem("token", res.token);
          router.push("/dashboard");
        } else {
          setSuccess(res.message ?? "Compte créé.");
        }
      } else {
        const res = await login(form.email, form.password);
        if (res.token) {
          localStorage.setItem("token", res.token);
        }
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f5f7f2]">
      {/* Background */}
      <div className="absolute inset-0">
        <Image
          src="/images/login/login-pc-phone.png"
          alt="Smart Filaha"
          fill
          priority
          className="object-cover object-center"
        />

        <div className="absolute inset-0 bg-white/10" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen px-4 py-6 sm:px-8 lg:px-12">
        <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1500px] items-center">
          <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_500px] xl:grid-cols-[1fr_530px]">

            {/* LEFT */}
            <section className="hidden text-[#064d3b] lg:block">
              <div className="max-w-[650px]">

                {/* Logo */}
                <div className="mb-12 flex items-center gap-4">
                  <Image
                    src="/images/login/logof.png"
                    alt="Smart Filaha"
                    width={78}
                    height={78}
                    className="h-[78px] w-[78px] object-contain"
                  />

                  <div>
                    <h1 className="text-4xl font-bold tracking-tight">
                      Smart Filaha
                    </h1>

                    <p className="mt-1 text-lg text-[#185e4c]">
                      Une agriculture plus intelligente
                    </p>
                  </div>
                </div>

                {/* Hero */}
                <h2 className="text-5xl font-bold leading-[1.12] tracking-tight xl:text-6xl">
                  Des cultures plus saines,
                  <br />
                  un avenir plus durable
                </h2>

                <p className="mt-7 max-w-[570px] text-lg leading-8 text-[#174f43]">
                  Smart Filaha vous accompagne avec l&apos;IA,
                  <br />
                  des conseils d&apos;experts, des capteurs intelligents
                  <br />
                  et des solutions adaptées à vos cultures.
                </p>

                {/* Features */}
                <div className="mt-12 grid max-w-[650px] grid-cols-3 gap-8">
                  <Feature
                    icon={<Sprout size={26} />}
                    title={
                      <>
                        Détection des maladies
                        <br />
                        par l&apos;IA
                      </>
                    }
                  />

                  <Feature
                    icon={<Radio size={26} />}
                    title={
                      <>
                        Suivi des cultures
                        <br />
                        avec capteurs
                      </>
                    }
                  />

                  <Feature
                    icon={<UserRound size={26} />}
                    title={
                      <>
                        Conseils d&apos;experts
                        <br />
                        agricoles
                      </>
                    }
                  />
                </div>
              </div>
            </section>

            {/* LOGIN CARD */}
            <section className="w-full">
              <div className="relative mx-auto w-full max-w-[530px] overflow-hidden rounded-[30px] border border-white/70 bg-white/90 p-7 shadow-2xl backdrop-blur-xl sm:p-10">

                {/* Decoration */}
                <div className="pointer-events-none absolute -bottom-10 -right-5 opacity-[0.08]">
                  <Leaf size={170} strokeWidth={1} />
                </div>

                {/* Language */}
                <div className="mb-5 flex justify-end">
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full border border-gray-100 bg-white px-4 py-2 text-sm font-medium text-[#174f43] shadow-sm"
                  >
                    <Globe size={17} />
                    Français
                    <span className="text-xs">⌄</span>
                  </button>
                </div>

                {/* Logo */}
                <div className="relative z-10 flex justify-center">
                  <Image
                    src="/images/login/logof.png"
                    alt="Smart Filaha"
                    width={68}
                    height={68}
                    className="h-[68px] w-[68px] object-contain"
                  />
                </div>

                {/* Title */}
                <div className="relative z-10 mt-3 text-center">
                  <h2 className="text-3xl font-bold text-[#075340] sm:text-4xl">
                    {isRegister ? "Créer un compte" : "Se connecter"}
                  </h2>

                  <p className="mt-2 text-[15px] text-[#607a74]">
                    {isRegister
                      ? "Rejoignez Smart Filaha"
                      : "Accédez à votre espace Smart Filaha"}
                  </p>
                </div>

                {/* Form */}
                <form
                  onSubmit={handleSubmit}
                  className="relative z-10 mt-8 space-y-4"
                >
                  {/* Name */}
                  {isRegister && (
                    <div className="relative">
                      <UserRound
                        size={19}
                        className="absolute left-5 top-1/2 -translate-y-1/2 text-[#46756a]"
                      />

                      <input
                        type="text"
                        placeholder="Nom complet"
                        value={form.name}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            name: e.target.value,
                          })
                        }
                        className="h-[58px] w-full rounded-2xl border border-[#c9ddd7] bg-white/80 pl-14 pr-5 text-[16px] text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653] focus:ring-2 focus:ring-[#087653]/10"
                      />
                    </div>
                  )}

                  {/* Email */}
                  <div className="relative">
                    <Mail
                      size={19}
                      className="absolute left-5 top-1/2 -translate-y-1/2 text-[#46756a]"
                    />

                    <input
                      type="email"
                      required
                      placeholder="Adresse e-mail"
                      value={form.email}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          email: e.target.value,
                        })
                      }
                      className="h-[58px] w-full rounded-2xl border border-[#c9ddd7] bg-white/80 pl-14 pr-5 text-[16px] text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653] focus:ring-2 focus:ring-[#087653]/10"
                    />
                  </div>

                  {/* Password */}
                  <div className="relative">
                    <LockKeyhole
                      size={19}
                      className="absolute left-5 top-1/2 -translate-y-1/2 text-[#46756a]"
                    />

                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Mot de passe"
                      value={form.password}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          password: e.target.value,
                        })
                      }
                      className="h-[58px] w-full rounded-2xl border border-[#c9ddd7] bg-white/80 pl-14 pr-14 text-[16px] text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653] focus:ring-2 focus:ring-[#087653]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-[#66817a]"
                      aria-label="Afficher le mot de passe"
                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>

                  {/* Remember */}
                  {!isRegister && (
                    <div className="flex items-center justify-between gap-3 px-1 text-sm">
                      <button
                        type="button"
                        onClick={() => setRememberMe(!rememberMe)}
                        className="flex items-center gap-2 text-[#174f43]"
                      >
                        <span
                          className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border ${
                            rememberMe
                              ? "border-[#087653] bg-[#087653] text-white"
                              : "border-[#9ab6ae] bg-white"
                          }`}
                        >
                          {rememberMe && <Check size={13} strokeWidth={3} />}
                        </span>

                        Se souvenir de moi
                      </button>

                      <button
                        type="button"
                        className="font-medium text-[#075f48] underline-offset-4 hover:underline"
                      >
                        Mot de passe oublié ?
                      </button>
                    </div>
                  )}

                  {error && (
                    <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
                  )}
                  {success && (
                    <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 flex h-[58px] w-full items-center justify-center gap-3 rounded-full bg-[#087d54] text-[17px] font-semibold text-white shadow-lg shadow-[#087d54]/20 transition hover:bg-[#066b48] disabled:opacity-60"
                  >
                    {loading ? "Chargement..." : isRegister ? "Créer mon compte" : "Se connecter"}
                    <ArrowRight size={21} />
                  </button>
                </form>

                {/* Or */}
                <div className="relative z-10 mt-7 flex items-center gap-4">
                  <div className="h-px flex-1 bg-[#dce7e3]" />

                  <span className="text-sm text-[#718681]">Ou</span>

                  <div className="h-px flex-1 bg-[#dce7e3]" />
                </div>

                {/* Register */}
                <button
                  type="button"
                  onClick={() => setIsRegister(!isRegister)}
                  className="relative z-10 mt-5 flex h-[58px] w-full items-center justify-center gap-3 rounded-full border border-[#087d54] bg-white/60 text-[16px] font-semibold text-[#075f48] transition hover:bg-[#eef8f4]"
                >
                  <UserRound size={20} />
                  {isRegister ? "J’ai déjà un compte" : "Créer un compte"}
                </button>

                {/* Conseiller */}
                <div className="relative z-10 mt-7 rounded-2xl border border-[#d8ebe4] bg-[#edf8f3]/80 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d9eee6] text-[#087653]">
                      <UserRound size={21} />
                    </div>

                    <div>
                      <p className="text-sm font-medium text-[#174f43]">
                        Vous êtes conseiller ?
                      </p>

                      <button
                        type="button"
                        className="mt-1 flex items-center gap-1 text-sm font-medium text-[#075f48] underline-offset-4 hover:underline"
                      >
                        Demander une inscription
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

function Feature({
  icon,
  title,
}: {
  icon: ReactNode;
  title: ReactNode;
}) {
  return (
    <div className="text-[#064d3b]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#075f48] text-white shadow-lg">
        {icon}
      </div>

      <p className="text-[15px] font-semibold leading-6">{title}</p>
    </div>
  );
}