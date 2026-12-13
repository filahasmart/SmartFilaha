
"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export type Lang = "fr" | "en" | "ar" | "darija";

export const LANGUAGES: {
  code: Lang;
  label: string;
  dir: "ltr" | "rtl";
}[] = [
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "en", label: "English", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "darija", label: "الدارجة", dir: "rtl" },
];

const dict = {
  fr: {
    tagline: "Une agriculture plus intelligente",
    nav_home: "Accueil",
    nav_farm: "Mon exploitation",
    nav_map: "Cartographie",
    nav_images: "Mes images",
    nav_documentation: "Documentation",
    nav_sensors: "Capteurs",
    nav_analysis: "IA & Analyse",
    nav_publications: "Publications",
    nav_products: "Produits",
    nav_messages: "Messages",
    nav_chat: "Chatbot IA",
    nav_profile: "Profil",
    nav_admin: "Administration",
    logout: "Se déconnecter",
    search: "Rechercher une culture, une maladie, une information...",
    hello: "Bonjour",
    hello_q: "Prêt à faire parler vos cultures ?",
    hello_desc:
      "Notre IA vous aide à détecter, analyser et améliorer la santé de vos plantes.",
    welcome: "Bienvenue",
    subtitle: "Votre espace agricole intelligent",
    description:
      "Surveillez vos cultures, détectez les maladies et prenez de meilleures décisions.",
    analyze: "Analyser une plante",
    take_photo: "Prendre une photo",
    import_image: "Importer une image",
    ask_ai: "Parler à l'agent IA",
    stat_parcels: "Parcelles surveillées",
    stat_images: "Images analysées",
    stat_alerts: "Alertes détectées",
    stat_crops: "Cultures suivies",
    stats_parcels: "Parcelles surveillées",
    stats_images: "Images analysées",
    stats_alerts: "Alertes détectées",
    analyses_done: "Analyses réalisées",
    to_check: "À vérifier",
    stats_crops: "Cultures suivies",
    your_farms: "Vos exploitations",
    agricultural_activity: "Votre activité agricole",
    map_title: "Ma carte agricole",
    map_preview: "Aperçu",
    map_message: "Ajoutez vos parcelles pour organiser votre exploitation.",
    configure: "Configurer",
    crops_title: "Mes cultures",
    crops_message: "Vos cultures apparaîtront ici après leur ajout.",
    coming_soon: "Bientôt disponible",
    healthy: "En bonne santé",
    monitoring: "Sous surveillance",
    disease_detected: "Maladie détectée",
    view_all: "Voir tout",
    documentation: "Consulter la documentation",
    documentation_desc: "Fiches, guides et conseils agricoles",
    import_desc: "Depuis votre galerie",
    ask_ai_desc: "Posez une question à l'assistant intelligent.",
    notifications: "Notifications",
    theme: "Changer le thème",
    footer: "Smart Filaha — Une agriculture plus intelligente",
    loading: "Chargement...",
  },

  en: {
    tagline: "Smarter agriculture",
    nav_home: "Home",
    nav_farm: "My farm",
    nav_map: "Mapping",
    nav_images: "My images",
    nav_documentation: "Documentation",
    nav_sensors: "Soil sensors",
    nav_analysis: "AI & Analysis",
    nav_publications: "Publications",
    nav_products: "Products",
    nav_messages: "Messages",
    nav_chat: "AI Chatbot",
    nav_profile: "Profile",
    nav_admin: "Administration",
    logout: "Log out",
    search: "Search for a crop, disease, or information...",
    hello: "Hello",
    hello_q: "Ready to make your crops thrive?",
    hello_desc:
      "Our AI helps you detect diseases, analyze results, and improve plant health.",
    welcome: "Welcome",
    subtitle: "Your smart farming space",
    description:
      "Monitor your crops, detect diseases and make better decisions.",
    analyze: "Analyze a plant",
    take_photo: "Take a photo",
    import_image: "Upload an image",
    ask_ai: "Talk to the AI agent",
    stat_parcels: "Monitored plots",
    stat_images: "Images analyzed",
    stat_alerts: "Detected alerts",
    stat_crops: "Tracked crops",
    stats_parcels: "Monitored plots",
    stats_images: "Images analyzed",
    stats_alerts: "Detected alerts",
    analyses_done: "Analyses completed",
    to_check: "Needs attention",
    stats_crops: "Tracked crops",
    your_farms: "Your farms",
    agricultural_activity: "Your farming activity",
    map_title: "My farm map",
    map_preview: "Preview",
    map_message: "Add your plots to organize your farm.",
    configure: "Configure",
    crops_title: "My crops",
    crops_message: "Your crops will appear here once added.",
    coming_soon: "Coming soon",
    healthy: "Healthy",
    monitoring: "Under monitoring",
    disease_detected: "Disease detected",
    view_all: "View all",
    documentation: "Browse documentation",
    documentation_desc: "Agricultural guides and advice",
    import_desc: "From your gallery",
    ask_ai_desc: "Ask the smart assistant a question.",
    notifications: "Notifications",
    theme: "Change theme",
    footer: "Smart Filaha — Smarter agriculture",
    loading: "Loading...",
  },

  ar: {
    tagline: "فلاحة أكثر ذكاءً",
    nav_home: "الرئيسية",
    nav_farm: "ضيعاتي",
    nav_map: "الخرائط",
    nav_images: "صوري",
    nav_documentation: "التوثيق",
    nav_sensors: "مستشعرات التربة",
    nav_analysis: "الذكاء الاصطناعي والتحليل",
    nav_publications: "المنشورات",
    nav_products: "المنتجات",
    nav_messages: "الرسائل",
    nav_chat: "المساعد الذكي",
    nav_profile: "الملف الشخصي",
    nav_admin: "الإدارة",
    logout: "تسجيل الخروج",
    search: "ابحث عن محصول أو مرض أو معلومة...",
    hello: "مرحباً",
    hello_q: "هل أنت مستعد لتحسين محاصيلك؟",
    hello_desc:
      "يساعدك الذكاء الاصطناعي على اكتشاف الأمراض وتحليل النتائج وتحسين صحة النباتات.",
    welcome: "مرحباً",
    subtitle: "فضاؤك الفلاحي الذكي",
    description: "راقب محاصيلك واكتشف الأمراض واتخذ قرارات أفضل.",
    analyze: "تحليل نبتة",
    take_photo: "التقاط صورة",
    import_image: "رفع صورة",
    ask_ai: "تحدث مع المساعد الذكي",
    stat_parcels: "القطع المراقبة",
    stat_images: "الصور المحللة",
    stat_alerts: "التنبيهات المكتشفة",
    stat_crops: "المحاصيل المتابعة",
    stats_parcels: "القطع المراقبة",
    stats_images: "الصور المحللة",
    stats_alerts: "التنبيهات المكتشفة",
    analyses_done: "التحاليل المنجزة",
    to_check: "تحتاج إلى المراجعة",
    stats_crops: "المحاصيل المتابعة",
    your_farms: "ضيعاتك",
    agricultural_activity: "نشاطك الفلاحي",
    map_title: "خريطتي الفلاحية",
    map_preview: "معاينة",
    map_message: "أضف قطعك لتنظيم ضيعتك.",
    configure: "إعداد",
    crops_title: "محاصيلي",
    crops_message: "ستظهر محاصيلك هنا بعد إضافتها.",
    coming_soon: "قريباً",
    healthy: "في صحة جيدة",
    monitoring: "تحت المراقبة",
    disease_detected: "تم اكتشاف مرض",
    view_all: "عرض الكل",
    documentation: "تصفح الوثائق",
    documentation_desc: "إرشادات ونصائح فلاحية",
    import_desc: "من معرض الصور",
    ask_ai_desc: "اطرح سؤالك على المساعد الذكي.",
    notifications: "الإشعارات",
    theme: "تغيير المظهر",
    footer: "Smart Filaha — فلاحة أكثر ذكاءً",
    loading: "جارٍ التحميل...",
  },

  darija: {
    tagline: "فلاحة أذكى",
    nav_home: "الرئيسية",
    nav_farm: "الضيعة ديالي",
    nav_map: "الخريطة",
    nav_images: "التصاور ديالي",
    nav_documentation: "التوثيق",
    nav_sensors: "كابتورات التربة",
    nav_analysis: "تحليل بالذكاء الاصطناعي",
    nav_publications: "المنشورات",
    nav_products: "المنتوجات",
    nav_messages: "الميساجات",
    nav_chat: "شات بوت الذكاء الاصطناعي",
    nav_profile: "البروفيل",
    nav_admin: "الإدارة",
    logout: "خرج من الحساب",
    search: "قلب على شي زرع ولا مرض ولا معلومة...",
    hello: "مرحبا",
    hello_q: "واش واجد تحسن الزرع ديالك؟",
    hello_desc:
      "الذكاء الاصطناعي كيعاونك تكتاشف الأمراض وتحلل النتائج وتحسن صحة النباتات ديالك.",
    welcome: "مرحبا",
    subtitle: "الفضاء الفلاحي الذكي ديالك",
    description: "راقب الزرع ديالك، اكتاشف الأمراض وخذ قرارات أحسن.",
    analyze: "حلل نبتة",
    take_photo: "صور نبتة",
    import_image: "دخل تصويرة",
    ask_ai: "هضر مع المساعد الذكي",
    stat_parcels: "القطع المراقبة",
    stat_images: "التصاور اللي تحللو",
    stat_alerts: "التنبيهات المكتاشفة",
    stat_crops: "الزروعات المتابعة",
    stats_parcels: "القطع اللي كتراقب",
    stats_images: "التصاور اللي تحللو",
    stats_alerts: "التنبيهات المكتاشفة",
    analyses_done: "التحاليل اللي تدارو",
    to_check: "خاصها المراجعة",
    stats_crops: "الزروعات اللي كتتابع",
    your_farms: "الضيعات ديالك",
    agricultural_activity: "النشاط الفلاحي ديالك",
    map_title: "الخريطة الفلاحية ديالي",
    map_preview: "معاينة",
    map_message: "زيد القطع ديالك باش تنظم الضيعة.",
    configure: "إعداد",
    crops_title: "الزروعات ديالي",
    crops_message: "الزروعات ديالك غادي يبانوا هنا منين تزيدهم.",
    coming_soon: "قريباً",
    healthy: "بصحة مزيانة",
    monitoring: "تحت المراقبة",
    disease_detected: "تكتاشف مرض",
    view_all: "شوف الكل",
    documentation: "شوف الوثائق",
    documentation_desc: "دليل ونصائح فلاحية",
    import_desc: "من التصاور ديالك",
    ask_ai_desc: "سول المساعد الذكي على اللي بغيتي.",
    notifications: "الإشعارات",
    theme: "بدل المظهر",
    footer: "Smart Filaha — فلاحة أذكى",
    loading: "كيحمل...",
  },
} as const;

export type TKey = keyof typeof dict.fr;

type LangContextValue = {
  lang: Lang;
  dir: "ltr" | "rtl";
  setLang: (l: Lang) => void;
  t: (key: TKey) => string;
};

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang") as Lang | null;

      if (saved && Object.prototype.hasOwnProperty.call(dict, saved)) {
        setLangState(saved);
      }
    } catch {
      // Keep the default language.
    }

    setReady(true);
  }, []);

  const dir = LANGUAGES.find((l) => l.code === lang)?.dir ?? "ltr";

  useEffect(() => {
    document.documentElement.lang = lang === "darija" ? "ar" : lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = (nextLang: Lang) => {
    setLangState(nextLang);

    try {
      localStorage.setItem("lang", nextLang);
    } catch {
      // Language still changes for the current session.
    }
  };

  const t = (key: TKey): string => dict[lang][key] ?? dict.fr[key];

  return (
    <LangContext.Provider value={{ lang, dir, setLang, t }}>
      {ready ? children : null}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);

  if (!ctx) {
    throw new Error("useLang must be used inside LanguageProvider");
  }

  return ctx;
}

