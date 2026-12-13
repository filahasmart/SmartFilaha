
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BotConversation,
  BotMessage,
  getBotConversations,
  createBotConversation,
  getBotConversation,
  sendBotMessage,
  deleteBotConversation,
} from "../../../lib/api";

export default function ChatPage() {
  const [token, setToken] = useState("");
  const [conversations, setConversations] = useState<BotConversation[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  const refreshConversations = useCallback(async (authToken: string) => {
    const data = await getBotConversations(authToken);
    setConversations(data);
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");

    if (!savedToken) {
      setError("Session introuvable. Reconnecte-toi.");
      setPageLoading(false);
      return;
    }

    setToken(savedToken);

    getBotConversations(savedToken)
      .then(setConversations)
      .catch(() => setError("Impossible de charger les conversations."))
      .finally(() => setPageLoading(false));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function openConversation(id: number) {
    if (!token) return;

    setError("");
    setActiveId(id);
    setMessages([]);

    try {
      const data = await getBotConversation(token, id);
      setMessages(data.messages);
    } catch {
      setError("Impossible de charger cette conversation.");
    }
  }

  async function newConversation() {
    if (!token || loading) return;

    setError("");

    try {
      const created = await createBotConversation(token);
      setActiveId(created.id);
      setMessages([]);
      await refreshConversations(token);
    } catch {
      setError("Impossible de créer une conversation.");
    }
  }

  async function sendMessage() {
    const message = input.trim();

    if (!message || !token || loading) return;

    let conversationId = activeId;

    setError("");
    setInput("");

    try {
      if (!conversationId) {
        const created = await createBotConversation(token);
        conversationId = created.id;
        setActiveId(created.id);
      }

      const temporaryMessage: BotMessage = {
        id: Date.now(),
        role: "user",
        content: message,
        created_at: new Date().toISOString(),
      };

      setMessages((old) => [...old, temporaryMessage]);
      setLoading(true);

      const result = await sendBotMessage(token, conversationId, message);

      const assistantMessage: BotMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: result.reply,
        created_at: new Date().toISOString(),
      };

      setMessages((old) => [...old, assistantMessage]);
      await refreshConversations(token);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Le chatbot n'a pas pu répondre."
      );
    } finally {
      setLoading(false);
    }
  }

  async function removeConversation(id: number) {
    if (!token) return;

    if (!window.confirm("Supprimer cette conversation ?")) return;

    try {
      await deleteBotConversation(token, id);

      setConversations((old) => old.filter((item) => item.id !== id));

      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
    } catch {
      setError("Impossible de supprimer la conversation.");
    }
  }

  return (
    <div className="flex h-[calc(100vh-100px)] min-h-[600px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-gray-200 bg-gray-50 md:flex">
        <div className="border-b border-gray-200 p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-700 text-2xl text-white">
              🌱
            </div>
            <div>
              <h2 className="font-bold text-gray-900">Smart Filaha AI</h2>
              <p className="text-xs text-gray-500">Assistant agricole</p>
            </div>
          </div>

          <button
            onClick={newConversation}
            className="w-full rounded-xl bg-green-700 px-4 py-3 font-semibold text-white transition hover:bg-green-800"
          >
            + Nouvelle conversation
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Historique
          </p>

          {conversations.map((conversation) => (
            <div
              key={conversation.id}
              className={`group mb-1 flex items-center gap-2 rounded-xl ${
                activeId === conversation.id
                  ? "bg-green-100"
                  : "hover:bg-gray-100"
              }`}
            >
              <button
                onClick={() => openConversation(conversation.id)}
                className="min-w-0 flex-1 px-3 py-3 text-left"
              >
                <p className="truncate text-sm font-medium text-gray-800">
                  {conversation.title}
                </p>
                <p className="mt-1 truncate text-xs text-gray-500">
                  {conversation.last_message || "Nouvelle conversation"}
                </p>
              </button>

              <button
                onClick={() => removeConversation(conversation.id)}
                title="Supprimer"
                className="mr-2 rounded-lg px-2 py-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
              >
                ×
              </button>
            </div>
          ))}

          {conversations.length === 0 && (
            <p className="px-2 py-5 text-center text-sm text-gray-400">
              Aucune conversation
            </p>
          )}
        </div>

        <div className="border-t border-gray-200 p-4 text-xs text-gray-500">
          Les conversations sont conservées pendant 24 heures.
        </div>
      </aside>

      {/* Main chat */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h1 className="font-bold text-gray-900">Assistant agricole</h1>
            <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Votre assistant Smart Filaha
            </p>
          </div>

          <button
            onClick={newConversation}
            className="rounded-lg border border-green-700 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50 md:hidden"
          >
            + Nouveau
          </button>
        </header>

        <section className="flex-1 overflow-y-auto bg-white px-4 py-6 md:px-8">
          {pageLoading ? (
            <div className="flex h-full items-center justify-center text-gray-500">
              Chargement...
            </div>
          ) : messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center text-center">
              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-5xl">
                🌿
              </div>

              <h2 className="text-2xl font-bold text-gray-900">
                Marhba bik f Smart Filaha!
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-500">
                سولني على الأمراض ديال النباتات، السقي، التربة،
                الأسمدة، أو أي سؤال فلاحي.
              </p>

              <div className="mt-7 grid w-full gap-3 sm:grid-cols-2">
                {[
                  "كيفاش نعالج مرض الطماطم؟",
                  "شنو أحسن وقت للسقي؟",
                  "كيفاش نحسن جودة التربة؟",
                  "كيفاش نعرف نقص العناصر الغذائية؟",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="rounded-xl border border-gray-200 p-4 text-left text-sm text-gray-700 transition hover:border-green-500 hover:bg-green-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 ${
                      message.role === "user"
                        ? "rounded-br-sm bg-green-700 text-white"
                        : "rounded-bl-sm border border-gray-100 bg-gray-50 text-gray-800"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-gray-100 px-5 py-3 text-sm text-gray-500">
                    Smart Filaha AI kayfakker...
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}

          {error && (
            <p className="mx-auto mt-4 max-w-3xl rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </section>

        <footer className="border-t border-gray-200 bg-white p-4 md:px-8">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
            className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-gray-300 bg-gray-50 p-2 focus-within:border-green-600"
          >
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ktib sou2alek hna..."
              rows={1}
              className="max-h-32 min-h-11 flex-1 resize-y bg-transparent px-3 py-3 text-sm text-gray-800 outline-none"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="rounded-xl bg-green-700 px-5 py-3 font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Envoyer
            </button>
          </form>

          <p className="mt-2 text-center text-xs text-gray-400">
            Les réponses de l'IA peuvent nécessiter une vérification.
          </p>
        </footer>
      </main>
    </div>
  );
}
