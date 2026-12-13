"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { ImagePlus, Newspaper, Search, Trash2, X } from "lucide-react";
import {
  assetUrl,
  createPublication,
  deletePublication,
  getPublications,
  type Publication,
  type PublicationType,
} from "../../../lib/api";
import { useLang } from "../../../lib/i18n";
import { useTexts, type TextKey } from "../../../lib/texts";
import { useUser } from "../../../lib/user-context";

type Filter = "all" | PublicationType;

const TABS: { value: Filter; key: TextKey }[] = [
  { value: "all", key: "tab_all" },
  { value: "conseil", key: "tab_conseil" },
  { value: "actualite", key: "tab_actualite" },
  { value: "question", key: "tab_question" },
];

const TYPE_STYLE: Record<PublicationType, string> = {
  conseil: "bg-[#d9eee6] text-[#075f48]",
  actualite: "bg-amber-100 text-amber-800",
  question: "bg-sky-100 text-sky-800",
};

const TYPE_KEY: Record<PublicationType, TextKey> = {
  conseil: "tab_conseil",
  actualite: "tab_actualite",
  question: "tab_question",
};

const ROLE_KEY: Record<"user" | "conseiller" | "admin", TextKey> = {
  user: "role_user",
  conseiller: "role_conseiller",
  admin: "role_admin",
};

export default function PublicationsPage() {
  const user = useUser();
  const t = useTexts();
  const { t: tl, lang } = useLang();

  const [items, setItems] = useState<Publication[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setQuery(search), 350);
    return () => clearTimeout(id);
  }, [search]);

  const load = useCallback(
    async (pageNum: number, replace: boolean) => {
      const token = localStorage.getItem("token");
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        const res = await getPublications(token, { type: filter, search: query, page: pageNum });
        setItems((prev) => (replace ? res.data : [...prev, ...res.data]));
        setPage(res.current_page);
        setLastPage(res.last_page);
      } catch (err) {
        setError(err instanceof Error ? err.message : t("error_generic"));
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filter, query]
  );

  useEffect(() => {
    load(1, true);
  }, [load]);

  const handleDelete = async (id: number) => {
    if (!window.confirm(t("delete_confirm"))) return;
    const token = localStorage.getItem("token") ?? "";
    try {
      await deletePublication(token, id);
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
    }
  };

  const dateLocale = lang === "darija" ? "ar" : lang;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* BANNER */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0b3d2e] to-[#1f7a4f] p-6 text-white shadow-lg lg:p-8">
        <h1 className="text-2xl font-bold lg:text-3xl">{t("pub_title")}</h1>
        <p className="mt-1 max-w-xl text-white/80">{t("pub_subtitle")}</p>
      </section>

      {/* COMPOSER */}
      <Composer
        onCreated={(p) => {
          // نبينو المنشور الجديد غير إلا كان كيناسب الفلتر الحالي
          if (filter === "all" || filter === p.type) setItems((prev) => [p, ...prev]);
        }}
      />

      {/* TABS */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === tab.value
                ? "bg-[#087d54] text-white shadow"
                : "bg-white text-[#174f43] hover:bg-[#eef8f4]"
            }`}
          >
            {t(tab.key)}
          </button>
        ))}
      </div>

      {/* SEARCH */}
      <div className="relative">
        <Search
          size={18}
          className="absolute start-4 top-1/2 -translate-y-1/2 text-[#66817a]"
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("search_pubs")}
          className="h-12 w-full rounded-full border border-[#d8e6e0] bg-white ps-11 pe-4 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {/* LIST */}
      <div className="space-y-5">
        {items.map((p) => {
          const img = assetUrl(p.image_url);
          const canDelete = user.role === "admin" || p.user_id === user.id;
          const authorRole = p.user?.role ?? "user";

          return (
            <article
              key={p.id}
              className="overflow-hidden rounded-3xl border border-[#e1ece7] bg-white shadow-sm"
            >
              <div className="flex items-start gap-3 p-4 sm:p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087d54] font-bold uppercase text-white">
                  {p.user?.name?.charAt(0) ?? "?"}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-[#075340]">{p.user?.name}</p>
                  <p className="text-xs text-[#607a74]">
                    {t(ROLE_KEY[authorRole])} ·{" "}
                    {new Date(p.created_at).toLocaleDateString(dateLocale, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${TYPE_STYLE[p.type]}`}
                >
                  {t(TYPE_KEY[p.type])}
                </span>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    aria-label={t("delete")}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              <div className="space-y-2 px-4 pb-4 sm:px-5 sm:pb-5">
                {p.title && (
                  <h2 className="text-lg font-bold leading-6 text-[#075340]">{p.title}</h2>
                )}
                <p className="whitespace-pre-line text-[15px] leading-7 text-[#3d5a53]">
                  {p.content}
                </p>
              </div>

              {img && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img} alt={p.title ?? ""} className="max-h-[420px] w-full object-cover" />
              )}
            </article>
          );
        })}
      </div>

      {loading && <p className="py-6 text-center text-[#607a74]">{tl("loading")}</p>}

      {!loading && items.length === 0 && !error && (
        <div className="rounded-3xl border border-dashed border-[#c9ddd7] bg-white p-10 text-center text-[#607a74]">
          <Newspaper className="mx-auto mb-2" size={32} />
          {t("no_posts")}
        </div>
      )}

      {!loading && page < lastPage && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => load(page + 1, false)}
            className="rounded-full border border-[#087d54] px-6 py-2.5 text-sm font-semibold text-[#075f48] hover:bg-[#eef8f4]"
          >
            {t("load_more")}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Composer ---------------- */

function Composer({ onCreated }: { onCreated: (p: Publication) => void }) {
  const t = useTexts();

  const [type, setType] = useState<PublicationType>("conseil");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickImage = (file: File | null) => {
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setError("");
    setSaving(true);
    try {
      const token = localStorage.getItem("token") ?? "";
      const fd = new FormData();
      fd.append("type", type);
      if (title.trim()) fd.append("title", title.trim());
      fd.append("content", content.trim());
      if (image) fd.append("image", image);

      const created = await createPublication(token, fd);
      onCreated(created);

      setTitle("");
      setContent("");
      pickImage(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
    } finally {
      setSaving(false);
    }
  };

  const types: PublicationType[] = ["conseil", "actualite", "question"];

  return (
    <form
      onSubmit={submit}
      className="space-y-3 rounded-3xl border border-[#e1ece7] bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap gap-2">
        {types.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setType(v)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              type === v ? TYPE_STYLE[v] + " ring-2 ring-[#087d54]/30" : "bg-[#f3f7f5] text-[#607a74]"
            }`}
          >
            {t(TYPE_KEY[v])}
          </button>
        ))}
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("post_title_ph")}
        maxLength={150}
        className="h-11 w-full rounded-xl border border-[#c9ddd7] px-4 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]"
      />

      <textarea
        required
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t("post_content_ph")}
        rows={3}
        maxLength={5000}
        className="w-full rounded-xl border border-[#c9ddd7] px-4 py-3 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]"
      />

      {preview && (
        <div className="relative w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="" className="h-28 rounded-xl object-cover" />
          <button
            type="button"
            onClick={() => pickImage(null)}
            aria-label={t("cancel")}
            className="absolute -end-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#174f43] shadow"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-[#075f48] hover:bg-[#eef8f4]">
          <ImagePlus size={18} />
          {t("f_photo")}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pickImage(e.target.files?.[0] ?? null)}
          />
        </label>

        <button
          type="submit"
          disabled={saving || !content.trim()}
          className="h-11 rounded-full bg-[#087d54] px-6 text-sm font-semibold text-white hover:bg-[#066b48] disabled:opacity-50"
        >
          {saving ? t("publishing") : t("publish")}
        </button>
      </div>
    </form>
  );
}