"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ImagePlus,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  addProduct,
  assetUrl,
  deleteProduct,
  getDiseaseOptions,
  getProducts,
  startConversation,
  type DiseaseOptions,
  type Product,
  type ProductCategory,
  type ProductTag,
} from "../../../lib/api";
import { useLang } from "../../../lib/i18n";
import { useTexts, type TextKey } from "../../../lib/texts";
import { useUser } from "../../../lib/user-context";

type Filter = "all" | ProductCategory;

const TABS: { value: Filter; key: TextKey }[] = [
  { value: "all", key: "tab_all" },
  { value: "produit", key: "tab_products" },
  { value: "annonce", key: "tab_ads" },
];

const ROLE_KEY = {
  user: "role_user",
  conseiller: "role_conseiller",
  admin: "role_admin",
} as const;

const UNITS = ["kg", "L", "sac", "unité"];

const pretty = (k: string | null) =>
  k ? k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "";

const inputCls =
  "h-11 w-full rounded-xl border border-[#c9ddd7] bg-white px-4 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]";

export default function ProductsPage() {
  const user = useUser();
  const router = useRouter();
  const t = useTexts();
  const { t: tl } = useLang();

  const [items, setItems] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [contactingId, setContactingId] = useState<number | null>(null);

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
        const res = await getProducts(token, { search: query, page: pageNum, category: filter });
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
    [query, filter]
  );

  useEffect(() => {
    load(1, true);
  }, [load]);

  const handleDelete = async (id: number) => {
    if (!window.confirm(t("delete_confirm"))) return;
    const token = localStorage.getItem("token") ?? "";
    try {
      await deleteProduct(token, id);
      setItems((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
    }
  };

  // نفتحو محادثة حقيقية مع البائع، ونمشيو لصفحة Messages
  const contact = async (p: Product) => {
    if (!p.seller) return;
    setContactingId(p.id);
    setError("");
    try {
      const token = localStorage.getItem("token") ?? "";
      const conv = await startConversation(token, p.seller.id);
      router.push(`/messages?c=${conv.id}&product=${p.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
      setContactingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* BANNER */}
      <section className="flex flex-col gap-4 rounded-3xl bg-gradient-to-r from-[#0b3d2e] to-[#1f7a4f] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between lg:p-8">
        <div>
          <h1 className="text-2xl font-bold lg:text-3xl">{t("products_title")}</h1>
          <p className="mt-1 max-w-xl text-white/80">{t("products_subtitle")}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#075340] shadow hover:bg-[#eef8f4]"
        >
          <Plus size={18} />
          {t("add_product")}
        </button>
      </section>

      {/* TABS */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setFilter(tab.value)}
            className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold transition ${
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
          placeholder={t("search_products")}
          className="h-12 w-full rounded-full border border-[#d8e6e0] bg-white ps-11 pe-4 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]"
        />
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {/* GRID */}
      {items.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {items.map((p) => (
            <ProductCard
              key={p.id}
              p={p}
              isMine={p.user_id === user.id}
              canDelete={user.role === "admin" || p.user_id === user.id}
              contacting={contactingId === p.id}
              onContact={() => contact(p)}
              onDelete={() => handleDelete(p.id)}
            />
          ))}
        </div>
      )}

      {loading && <p className="py-6 text-center text-[#607a74]">{tl("loading")}</p>}

      {!loading && items.length === 0 && !error && (
        <div className="rounded-3xl border border-dashed border-[#c9ddd7] bg-white p-10 text-center text-[#607a74]">
          <Package className="mx-auto mb-2" size={32} />
          {t("no_products")}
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

      {showForm && (
        <ProductForm
          onClose={() => setShowForm(false)}
          onCreated={(p) => {
            if (filter === "all" || filter === p.category) setItems((prev) => [p, ...prev]);
            setShowForm(false);
          }}
        />
      )}
    </div>
  );
}

/* ---------------- Carte produit ---------------- */

function ProductCard({
  p,
  isMine,
  canDelete,
  contacting,
  onContact,
  onDelete,
}: {
  p: Product;
  isMine: boolean;
  canDelete: boolean;
  contacting: boolean;
  onContact: () => void;
  onDelete: () => void;
}) {
  const t = useTexts();
  const img = assetUrl(p.image_url);
  const hasPrice = p.price !== null && p.price !== undefined;
  const price = hasPrice
    ? `${Number(p.price).toLocaleString()} DH${p.unit ? ` / ${p.unit}` : ""}`
    : t("price_on_request");
  const isPro = p.seller?.role === "conseiller" || p.seller?.role === "admin";

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-[#e1ece7] bg-white shadow-sm transition hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#eef8f4]">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={p.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-[#9ab6ae]">
            <Package size={44} />
          </div>
        )}

        <span
          className={`absolute start-3 top-3 rounded-full px-3 py-1 text-xs font-semibold text-white shadow ${
            p.category === "annonce" ? "bg-orange-500" : "bg-[#087d54]"
          }`}
        >
          {t(p.category === "annonce" ? "cat_annonce" : "cat_produit")}
        </span>

        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={t("delete")}
            className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-red-600 shadow hover:bg-white"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d9eee6] font-bold uppercase text-[#087653]">
            {p.seller?.name?.charAt(0) ?? "?"}
          </span>
          <div className="min-w-0 flex-1 leading-4">
            <p className="truncate text-sm font-semibold text-[#075340]">{p.seller?.name}</p>
            <p className="truncate text-xs text-[#607a74]">
              {p.seller ? t(ROLE_KEY[p.seller.role]) : ""}
            </p>
          </div>
          {isPro && (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#eef8f4] px-2 py-1 text-[11px] font-semibold text-[#087653]">
              <BadgeCheck size={13} />
              {t("verified")}
            </span>
          )}
        </div>

        <h2 className="text-lg font-bold leading-6 text-[#075340]">{p.name}</h2>

        {p.description && (
          <p className="line-clamp-2 text-sm leading-6 text-[#4f6b64]">{p.description}</p>
        )}

        {p.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {p.tags.map((tag, i) => (
              <span
                key={tag.id ?? i}
                className="rounded-full bg-[#eef8f4] px-2.5 py-1 text-[11px] font-medium text-[#075f48]"
              >
                {pretty(tag.crop_key)}
                {tag.crop_key && tag.problem_key ? " · " : ""}
                {pretty(tag.problem_key)}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="text-base font-bold text-[#075340]">{price}</span>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              p.in_stock ? "bg-[#e3f5ec] text-[#087653]" : "bg-red-50 text-red-600"
            }`}
          >
            {t(p.in_stock ? "in_stock" : "out_of_stock")}
          </span>
        </div>

        {p.city && (
          <span className="flex items-center gap-1 text-xs text-[#607a74]">
            <MapPin size={14} />
            {p.city}
          </span>
        )}

        {!isMine && p.seller && (
          <button
            type="button"
            onClick={onContact}
            disabled={contacting}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#087d54] text-sm font-semibold text-white hover:bg-[#066b48] disabled:opacity-60"
          >
            <MessageCircle size={17} />
            {t("contact_seller")}
          </button>
        )}
      </div>
    </article>
  );
}

/* ---------------- Formulaire d'ajout ---------------- */

function ProductForm({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (p: Product) => void;
}) {
  const t = useTexts();

  const [options, setOptions] = useState<DiseaseOptions>({ crops: [], problems: [] });
  const [category, setCategory] = useState<ProductCategory>("produit");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [unit, setUnit] = useState("kg");
  const [city, setCity] = useState("");
  const [inStock, setInStock] = useState(true);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [tags, setTags] = useState<ProductTag[]>([]);
  const [crop, setCrop] = useState("");
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) getDiseaseOptions(token).then(setOptions).catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const pickImage = (file: File | null) => {
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const addTag = () => {
    if (!crop && !problem) return;
    const exists = tags.some(
      (x) => x.crop_key === (crop || null) && x.problem_key === (problem || null)
    );
    if (!exists) {
      setTags([...tags, { crop_key: crop || null, problem_key: problem || null }]);
    }
    setCrop("");
    setProblem("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const token = localStorage.getItem("token") ?? "";
      const fd = new FormData();
      fd.append("name", name);
      fd.append("category", category);
      fd.append("in_stock", inStock ? "1" : "0");
      if (description) fd.append("description", description);
      if (price) {
        fd.append("price", price);
        fd.append("unit", unit);
      }
      if (city) fd.append("city", city);
      if (image) fd.append("image", image);
      fd.append("tags", JSON.stringify(tags));

      const created = await addProduct(token, fd);
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <form
        onSubmit={submit}
        className="max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#075340]">{t("form_product_title")}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("cancel")}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#eef8f4]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Type */}
        <div className="flex gap-2">
          {(["produit", "annonce"] as ProductCategory[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`flex-1 rounded-full py-2 text-sm font-semibold transition ${
                category === c
                  ? "bg-[#087d54] text-white shadow"
                  : "bg-[#f3f7f5] text-[#607a74]"
              }`}
            >
              {t(c === "annonce" ? "cat_annonce" : "cat_produit")}
            </button>
          ))}
        </div>

        {/* Photo */}
        <label className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-[#c9ddd7] p-3 hover:bg-[#f5faf8]">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-20 w-20 rounded-xl object-cover" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-[#eef8f4] text-[#087653]">
              <ImagePlus size={26} />
            </span>
          )}
          <span className="text-sm font-medium text-[#174f43]">{t("f_photo")}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => pickImage(e.target.files?.[0] ?? null)}
          />
        </label>

        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("f_name")}
          maxLength={150}
          className={inputCls}
        />

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t("f_description")}
          rows={3}
          maxLength={5000}
          className="w-full rounded-xl border border-[#c9ddd7] bg-white px-4 py-3 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]"
        />

        <div className="grid grid-cols-[1fr_auto] gap-3">
          <input
            type="number"
            min="0"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={t("f_price")}
            className={inputCls}
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            aria-label={t("f_unit")}
            className="h-11 rounded-xl border border-[#c9ddd7] bg-white px-3 text-sm text-[#174f43] outline-none focus:border-[#087653]"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                / {u}
              </option>
            ))}
          </select>
        </div>

        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder={t("f_city")}
          maxLength={100}
          className={inputCls}
        />

        <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-[#174f43]">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="h-5 w-5 accent-[#087d54]"
          />
          {t("f_in_stock")}
        </label>

        {/* Cibles */}
        <div className="space-y-3 rounded-2xl bg-[#f5faf8] p-4">
          <div>
            <p className="text-sm font-semibold text-[#075340]">{t("f_targets")}</p>
            <p className="mt-0.5 text-xs text-[#607a74]">{t("f_targets_hint")}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <select value={crop} onChange={(e) => setCrop(e.target.value)} className={inputCls}>
              <option value="">{t("f_crop")}: {t("f_any")}</option>
              {options.crops.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>

            <select value={problem} onChange={(e) => setProblem(e.target.value)} className={inputCls}>
              <option value="">{t("f_problem")}: {t("f_any")}</option>
              {options.problems.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={addTag}
            disabled={!crop && !problem}
            className="flex items-center gap-1.5 rounded-full border border-[#087d54] px-4 py-2 text-sm font-semibold text-[#075f48] hover:bg-white disabled:opacity-40"
          >
            <Plus size={15} />
            {t("f_add_target")}
          </button>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#075f48] shadow-sm"
                >
                  {pretty(tag.crop_key)}
                  {tag.crop_key && tag.problem_key ? " · " : ""}
                  {pretty(tag.problem_key)}
                  <button
                    type="button"
                    onClick={() => setTags(tags.filter((_, idx) => idx !== i))}
                    aria-label={t("delete")}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-full border border-[#c9ddd7] text-sm font-semibold text-[#174f43] hover:bg-[#f5faf8]"
          >
            {t("cancel")}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-12 flex-1 rounded-full bg-[#087d54] text-sm font-semibold text-white hover:bg-[#066b48] disabled:opacity-60"
          >
            {saving ? t("saving") : t("save")}
          </button>
        </div>
    </form>
    </div>
  );
}