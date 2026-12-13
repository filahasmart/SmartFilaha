function getApiOrigin() {
  if (typeof window === "undefined") return "http://127.0.0.1:8000";
  return `http://${window.location.hostname}:8000`;
}

const getApiUrl = () => `${getApiOrigin()}/api`;

// الصور كتتخزن بمسار نسبي (/storage/...)، كنزيدو ليها عنوان Laravel
export function assetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${getApiOrigin()}${path}`;
}

export type Role = "user" | "conseiller" | "admin";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  language: string;
  is_approved: boolean;
  is_active: boolean;
};

type AuthResponse = { user: User; token: string | null; message?: string };

export type Paginated<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
};

export type Seller = { id: number; name: string; role: Role };

export type ProductTag = {
  id?: number;
  crop_key: string | null;
  problem_key: string | null;
};

export type ProductCategory = "produit" | "annonce";

export type Product = {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  price: string | null;
  unit: string | null;
  category: ProductCategory;
  in_stock: boolean;
  image_url: string | null;
  city: string | null;
  created_at: string;
  tags: ProductTag[];
  seller?: Seller;
};

export type ProductBrief = {
  id: number;
  name: string;
  price: string | null;
  image_url: string | null;
};

export type PublicationType = "conseil" | "actualite" | "question";

export type Publication = {
  id: number;
  user_id: number;
  title: string | null;
  type: PublicationType;
  content: string;
  image_url: string | null;
  created_at: string;
  user?: { id: number; name: string; role: Role };
};

export type DiseaseOptions = {
  crops: { key: string; label: string }[];
  problems: { key: string; label: string }[];
};

export type ConversationItem = {
  id: number;
  other: Seller | null;
  last_message: { body: string; sender_id: number; created_at: string } | null;
  last_message_at: string | null;
  unread: number;
};

export type ChatMessage = {
  id: number;
  conversation_id: number;
  sender_id: number;
  body: string;
  created_at: string;
  read_at: string | null;
  product: ProductBrief | null;
};

export type Thread = { other: Seller | null; messages: ChatMessage[] };

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const isForm =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  const res = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const firstError = data.errors ? Object.values(data.errors).flat()[0] : null;
    throw new Error((firstError as string) || data.message || "Erreur serveur.");
  }
  return data as T;
}

const auth = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
});

/* ---------- Auth ---------- */

export function login(email: string, password: string) {
  return request<AuthResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function register(data: {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role: "user" | "conseiller";
}) {
  return request<AuthResponse>("/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function me(token: string) {
  return request<User>("/me", auth(token));
}

export function logout(token: string) {
  return request<{ message: string }>("/logout", {
    method: "POST",
    ...auth(token),
  });
}

/* ---------- Diseases ---------- */

export function getDiseaseOptions(token: string) {
  return request<DiseaseOptions>("/diseases/options", auth(token));
}

/* ---------- Products ---------- */

export function getProducts(
  token: string,
  opts: { search?: string; page?: number; category?: ProductCategory | "all" } = {}
) {
  const qs = new URLSearchParams({ page: String(opts.page ?? 1) });
  if (opts.search) qs.set("search", opts.search);
  if (opts.category && opts.category !== "all") qs.set("category", opts.category);
  return request<Paginated<Product>>(`/products?${qs}`, auth(token));
}

export function getProduct(token: string, id: number) {
  return request<Product>(`/products/${id}`, auth(token));
}

export function getProductsForDisease(token: string, diseaseKey: string) {
  const qs = new URLSearchParams({ disease_key: diseaseKey });
  return request<(Product & { match_score: number })[]>(
    `/products/for-disease?${qs}`,
    auth(token)
  );
}

export function addProduct(token: string, form: FormData) {
  return request<Product>("/products", {
    method: "POST",
    body: form,
    ...auth(token),
  });
}

export function deleteProduct(token: string, id: number) {
  return request<{ message: string }>(`/products/${id}`, {
    method: "DELETE",
    ...auth(token),
  });
}

/* ---------- Publications ---------- */

export function getPublications(
  token: string,
  opts: { type?: PublicationType | "all"; search?: string; page?: number } = {}
) {
  const qs = new URLSearchParams({ page: String(opts.page ?? 1) });
  if (opts.type && opts.type !== "all") qs.set("type", opts.type);
  if (opts.search) qs.set("search", opts.search);
  return request<Paginated<Publication>>(`/publications?${qs}`, auth(token));
}

export function createPublication(token: string, form: FormData) {
  return request<Publication>("/publications", {
    method: "POST",
    body: form,
    ...auth(token),
  });
}

export function deletePublication(token: string, id: number) {
  return request<{ message: string }>(`/publications/${id}`, {
    method: "DELETE",
    ...auth(token),
  });
}

/* ---------- Messages ---------- */

export function getConversations(token: string) {
  return request<ConversationItem[]>("/conversations", auth(token));
}

export function startConversation(token: string, userId: number) {
  return request<{ id: number }>("/conversations", {
    method: "POST",
    body: JSON.stringify({ user_id: userId }),
    ...auth(token),
  });
}

export function getThread(token: string, conversationId: number) {
  return request<Thread>(`/conversations/${conversationId}/messages`, auth(token));
}

export function sendMessage(
  token: string,
  conversationId: number,
  body: string,
  productId?: number
) {
  return request<ChatMessage>(`/conversations/${conversationId}/messages`, {
    method: "POST",
    body: JSON.stringify({ body, product_id: productId ?? null }),
    ...auth(token),
  });
}
// ---------- Plant AI Analysis ----------

function getAiOrigin() {
  if (process.env.NEXT_PUBLIC_AI_URL) {
    return process.env.NEXT_PUBLIC_AI_URL.replace(/\/$/, "");
  }

  if (typeof window === "undefined") {
    return "http://127.0.0.1:8001";
  }

  return `http://${window.location.hostname}:8001`;
}

export type PlantPrediction = {
  success: boolean;
  prediction: string;
  confidence: number;
  top_results: {
    class: string;
    confidence: number;
  }[];
};

export async function analyzePlantImage(
  file: File
): Promise<PlantPrediction> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${getAiOrigin()}/predict`, {
    method: "POST",
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Échec de l'analyse de l'image."
    );
  }

  return data as PlantPrediction;
}

/* ---------- AI Chatbot ---------- */

export type BotConversation = {
  id: number;
  title: string;
  updated_at: string;
  last_message: string | null;
};

export type BotMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

export async function getBotConversations(token: string) {
  return request<BotConversation[]>(
    "/chatbot/conversations",
    auth(token)
  );
}

export async function createBotConversation(token: string) {
  return request<{ id: number; title: string }>(
    "/chatbot/conversations",
    {
      method: "POST",
      ...auth(token),
    }
  );
}

export async function getBotConversation(token: string, id: number) {
  return request<{
    id: number;
    title: string;
    messages: BotMessage[];
  }>(`/chatbot/conversations/${id}`, auth(token));
}

export async function sendBotMessage(
  token: string,
  id: number,
  message: string
) {
  return request<{ success: boolean; reply: string }>(
    `/chatbot/conversations/${id}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ message }),
      ...auth(token),
    }
  );
}

export async function deleteBotConversation(token: string, id: number) {
  return request<{ message: string }>(
    `/chatbot/conversations/${id}`,
    {
      method: "DELETE",
      ...auth(token),
    }
  );
}
