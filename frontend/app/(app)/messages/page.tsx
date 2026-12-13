"use client";

import {
  FormEvent,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, MessageSquare, Package, Send } from "lucide-react";
import {
  assetUrl,
  getConversations,
  getProduct,
  getThread,
  sendMessage,
  type ConversationItem,
  type Product,
  type Thread,
} from "../../../lib/api";
import { useTexts } from "../../../lib/texts";
import { useUser } from "../../../lib/user-context";

const ROLE_KEY = {
  user: "role_user",
  conseiller: "role_conseiller",
  admin: "role_admin",
} as const;

const token = () => localStorage.getItem("token") ?? "";

const timeLabel = (iso: string) => {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay
    ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString([], { day: "numeric", month: "short" });
};

export default function MessagesPage() {
  return (
    <Suspense fallback={null}>
      <MessagesInner />
    </Suspense>
  );
}

function MessagesInner() {
  const user = useUser();
  const t = useTexts();
  const router = useRouter();
  const params = useSearchParams();

  const activeId = params.get("c") ? Number(params.get("c")) : null;
  const productId = params.get("product");

  const [list, setList] = useState<ConversationItem[]>([]);
  const [thread, setThread] = useState<Thread | null>(null);
  const [draft, setDraft] = useState("");
  const [ctx, setCtx] = useState<Product | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async () => {
    try {
      setList(await getConversations(token()));
    } catch {
      /* نعاودو فـ الدورة الجاية */
    }
  }, []);

  const loadThread = useCallback(async (id: number) => {
    try {
      setThread(await getThread(token(), id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "");
    }
  }, []);

  // لائحة المحادثات
  useEffect(() => {
    loadList();
    const id = setInterval(loadList, 10000);
    return () => clearInterval(id);
  }, [loadList]);

  // المحادثة المفتوحة
  useEffect(() => {
    setError("");
    if (!activeId) {
      setThread(null);
      return;
    }
    loadThread(activeId).then(loadList);
    const id = setInterval(() => loadThread(activeId), 5000);
    return () => clearInterval(id);
  }, [activeId, loadThread, loadList]);

  // المنتوج اللي جاي منو الفلاح (من زر "Contacter")
  useEffect(() => {
    if (!productId) {
      setCtx(null);
      return;
    }
    getProduct(token(), Number(productId))
      .then((p) => {
        setCtx(p);
        setDraft((prev) => prev || t("msg_interested").replace("{name}", p.name));
      })
      .catch(() => setCtx(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread?.messages.length]);

  const open = (id: number) => router.push(`/messages?c=${id}`);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeId || !draft.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const msg = await sendMessage(token(), activeId, draft.trim(), ctx?.id);
      setThread((prev) => (prev ? { ...prev, messages: [...prev.messages, msg] } : prev));
      setDraft("");
      if (ctx) {
        setCtx(null);
        router.replace(`/messages?c=${activeId}`);
      }
      loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-14rem)] overflow-hidden rounded-3xl border border-[#e1ece7] bg-white shadow-sm lg:h-[calc(100dvh-10rem)]">
      {/* LISTE */}
      <aside
        className={`w-full shrink-0 flex-col border-[#e1ece7] lg:flex lg:w-80 lg:border-e ${
          activeId ? "hidden" : "flex"
        }`}
      >
        <h1 className="border-b border-[#e1ece7] p-4 text-lg font-bold text-[#075340]">
          {t("msg_title")}
        </h1>

        <div className="flex-1 overflow-y-auto">
          {list.length === 0 && (
            <p className="p-6 text-center text-sm text-[#607a74]">{t("msg_empty_list")}</p>
          )}

          {list.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => open(c.id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-start transition hover:bg-[#f5faf8] ${
                c.id === activeId ? "bg-[#eef8f4]" : ""
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087d54] font-bold uppercase text-white">
                {c.other?.name?.charAt(0) ?? "?"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-[#075340]">
                    {c.other?.name}
                  </span>
                  {c.last_message_at && (
                    <span className="shrink-0 text-[11px] text-[#78908a]">
                      {timeLabel(c.last_message_at)}
                    </span>
                  )}
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-[#607a74]">
                    {c.last_message?.body}
                  </span>
                  {c.unread > 0 && (
                    <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#087d54] px-1.5 text-[11px] font-bold text-white">
                      {c.unread}
                    </span>
                  )}
                </span>
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* CONVERSATION */}
      <section className={`min-w-0 flex-1 flex-col lg:flex ${activeId ? "flex" : "hidden"}`}>
        {!activeId && (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-[#607a74]">
            <MessageSquare size={36} />
            <p className="text-sm">{t("msg_select")}</p>
          </div>
        )}

        {activeId && (
          <>
            <header className="flex items-center gap-3 border-b border-[#e1ece7] p-3 sm:p-4">
              <button
                type="button"
                onClick={() => router.push("/messages")}
                aria-label="Retour"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#eef8f4] lg:hidden"
              >
                <ArrowLeft size={18} className="rtl:rotate-180" />
              </button>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#087d54] font-bold uppercase text-white">
                {thread?.other?.name?.charAt(0) ?? "?"}
              </span>
              <div className="leading-4">
                <p className="font-semibold text-[#075340]">{thread?.other?.name}</p>
                {thread?.other && (
                  <p className="text-xs text-[#607a74]">{t(ROLE_KEY[thread.other.role])}</p>
                )}
              </div>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#f7faf8] p-4">
              {thread?.messages.map((m) => {
                const mine = m.sender_id === user.id;
                const pImg = assetUrl(m.product?.image_url);

                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-6 shadow-sm ${
                        mine
                          ? "bg-[#087d54] text-white"
                          : "border border-[#e1ece7] bg-white text-[#174f43]"
                      }`}
                    >
                      {m.product && (
                        <div
                          className={`mb-2 flex items-center gap-2 rounded-xl p-2 ${
                            mine ? "bg-white/15" : "bg-[#eef8f4]"
                          }`}
                        >
                          {pImg ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={pImg} alt="" className="h-10 w-10 rounded-lg object-cover" />
                          ) : (
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/30">
                              <Package size={18} />
                            </span>
                          )}
                          <span className="min-w-0 text-xs leading-4">
                            <span className="block truncate font-semibold">{m.product.name}</span>
                            {m.product.price && (
                              <span className="opacity-80">
                                {Number(m.product.price).toLocaleString()} DH
                              </span>
                            )}
                          </span>
                        </div>
                      )}
                      <p className="whitespace-pre-line break-words">{m.body}</p>
                      <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-[#78908a]"}`}>
                        {timeLabel(m.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {ctx && (
              <div className="flex items-center gap-3 border-t border-[#e1ece7] bg-[#eef8f4] px-4 py-2 text-xs text-[#075f48]">
                <Package size={16} />
                <span className="min-w-0 flex-1 truncate">
                  {t("msg_about")} : <strong>{ctx.name}</strong>
                </span>
              </div>
            )}

            {error && (
              <p className="bg-red-50 px-4 py-2 text-xs text-red-700">{error}</p>
            )}

            <form onSubmit={send} className="flex items-center gap-2 border-t border-[#e1ece7] p-3">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t("msg_placeholder")}
                maxLength={2000}
                className="h-11 flex-1 rounded-full border border-[#c9ddd7] px-4 text-sm text-[#174f43] outline-none placeholder:text-[#78908a] focus:border-[#087653]"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                aria-label={t("msg_send")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#087d54] text-white hover:bg-[#066b48] disabled:opacity-50"
              >
                <Send size={18} className="rtl:-scale-x-100" />
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}  