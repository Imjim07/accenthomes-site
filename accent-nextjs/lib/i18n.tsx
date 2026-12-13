"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type LangCode = "en" | "fr" | "es" | "pt" | "ar" | "zh" | "yo" | "ig" | "ha";

export interface LangMeta {
  name: string;
  flag: string;
  dir: "ltr" | "rtl";
}

export const LANG_META: Record<LangCode, LangMeta> = {
  en: { name: "English", flag: "🇬🇧", dir: "ltr" },
  fr: { name: "Français", flag: "🇫🇷", dir: "ltr" },
  es: { name: "Español", flag: "🇪🇸", dir: "ltr" },
  pt: { name: "Português", flag: "🇵🇹", dir: "ltr" },
  ar: { name: "العربية", flag: "🇸🇦", dir: "rtl" },
  zh: { name: "中文", flag: "🇨🇳", dir: "ltr" },
  yo: { name: "Yorùbá", flag: "🇳🇬", dir: "ltr" },
  ig: { name: "Igbo", flag: "🇳🇬", dir: "ltr" },
  ha: { name: "Hausa", flag: "🇳🇬", dir: "ltr" },
};

/**
 * Scoped to the strings this rebuild actually renders (nav, hero, section
 * headers, footer, booking flow). Long-form section body copy (Why Us
 * descriptions, testimonials, neighbourhood blurbs) stays English-only for
 * now — full-parity translation of that copy is a follow-up, not silently
 * claimed here.
 */
export const DICT: Record<LangCode, Record<string, string>> = {
  en: {
    nav_residences: "Residences", nav_neighbourhood: "Neighbourhood", nav_contact: "Contact", nav_book: "Book a stay",
    hero_eyebrow: "Asaba, Delta State — Nigeria", hero_title_1: "Four Homes", hero_title_2: "Yours To Choose",
    hero_sub: "Experience the pinnacle of luxury living in Asaba. Meticulously appointed residences where every detail speaks of refinement and every stay feels like an event.",
    hero_cta: "Browse Residences", hero_cta2: "Ask a question",
    sec_apartments: "Our residences", sec_why: "Why Accent Homes", sec_experiences: "Experiences in Asaba",
    sec_testimonials: "What our guests say", sec_neighbourhood: "What's around you", sec_lagos: "Lagos, coming soon", sec_contact: "Get in touch",
    apt_view: "View residence →", apt_available: "Available", apt_booked: "Currently booked", apt_per_night: "/ night",
    footer_site: "Site", footer_legal: "Legal", footer_residences: "Residences", footer_neighbourhood: "Neighbourhood",
    footer_lagos: "Lagos (coming soon)", footer_help: "Help", footer_privacy: "Privacy Policy", footer_terms: "Terms & Conditions",
    footer_house_rules: "House Rules", footer_cancellation: "Cancellation Policy", footer_faqs: "FAQs",
    footer_rights: "All rights reserved.",
    currency_label: "Currency", language_label: "Language",
    booking_step: "Step {n} of 3", booking_details: "Your details", booking_review: "Review & pay", booking_pay: "Payment", booking_confirmed: "Booking confirmed",
    field_name: "Full name", field_email: "Email address", field_phone: "Phone number", field_message: "Message",
    field_checkin: "Check-in", field_checkout: "Check-out", field_guests: "Guests",
    btn_continue: "Continue to review", btn_back: "Back", btn_pay: "Pay now", btn_send: "Send enquiry", btn_done: "Done", btn_retry: "Retry",
  },
  fr: {
    nav_residences: "Résidences", nav_neighbourhood: "Quartier", nav_contact: "Contact", nav_book: "Réserver",
    hero_eyebrow: "Asaba, État du Delta — Nigeria", hero_title_1: "Quatre Résidences", hero_title_2: "À Vous de Choisir",
    hero_sub: "Découvrez le summum du luxe à Asaba. Des résidences méticuleusement aménagées où chaque détail évoque le raffinement.",
    hero_cta: "Voir les résidences", hero_cta2: "Poser une question",
    sec_apartments: "Nos résidences", sec_why: "Pourquoi Accent Homes", sec_experiences: "Expériences à Asaba",
    sec_testimonials: "Avis de nos clients", sec_neighbourhood: "Autour de vous", sec_lagos: "Lagos, bientôt disponible", sec_contact: "Contactez-nous",
    apt_view: "Voir la résidence →", apt_available: "Disponible", apt_booked: "Déjà réservé", apt_per_night: "/ nuit",
    footer_site: "Site", footer_legal: "Mentions légales", footer_residences: "Résidences", footer_neighbourhood: "Quartier",
    footer_lagos: "Lagos (bientôt)", footer_help: "Aide", footer_privacy: "Politique de confidentialité", footer_terms: "Conditions générales",
    footer_house_rules: "Règlement intérieur", footer_cancellation: "Politique d'annulation", footer_faqs: "FAQ",
    footer_rights: "Tous droits réservés.",
    currency_label: "Devise", language_label: "Langue",
    booking_step: "Étape {n} sur 3", booking_details: "Vos informations", booking_review: "Vérifier et payer", booking_pay: "Paiement", booking_confirmed: "Réservation confirmée",
    field_name: "Nom complet", field_email: "Adresse e-mail", field_phone: "Numéro de téléphone", field_message: "Message",
    field_checkin: "Arrivée", field_checkout: "Départ", field_guests: "Voyageurs",
    btn_continue: "Continuer", btn_back: "Retour", btn_pay: "Payer maintenant", btn_send: "Envoyer", btn_done: "Terminé", btn_retry: "Réessayer",
  },
  es: {
    nav_residences: "Residencias", nav_neighbourhood: "Alrededores", nav_contact: "Contacto", nav_book: "Reservar",
    hero_eyebrow: "Asaba, Estado de Delta — Nigeria", hero_title_1: "Cuatro Residencias", hero_title_2: "Para Elegir",
    hero_sub: "Viva el máximo lujo en Asaba. Residencias meticulosamente diseñadas donde cada detalle habla de refinamiento.",
    hero_cta: "Ver residencias", hero_cta2: "Hacer una pregunta",
    sec_apartments: "Nuestras residencias", sec_why: "Por qué Accent Homes", sec_experiences: "Experiencias en Asaba",
    sec_testimonials: "Lo que dicen nuestros huéspedes", sec_neighbourhood: "Qué hay cerca", sec_lagos: "Lagos, próximamente", sec_contact: "Contáctenos",
    apt_view: "Ver residencia →", apt_available: "Disponible", apt_booked: "Ya reservado", apt_per_night: "/ noche",
    footer_site: "Sitio", footer_legal: "Legal", footer_residences: "Residencias", footer_neighbourhood: "Alrededores",
    footer_lagos: "Lagos (próximamente)", footer_help: "Ayuda", footer_privacy: "Política de privacidad", footer_terms: "Términos y condiciones",
    footer_house_rules: "Normas de la casa", footer_cancellation: "Política de cancelación", footer_faqs: "Preguntas frecuentes",
    footer_rights: "Todos los derechos reservados.",
    currency_label: "Moneda", language_label: "Idioma",
    booking_step: "Paso {n} de 3", booking_details: "Tus datos", booking_review: "Revisar y pagar", booking_pay: "Pago", booking_confirmed: "Reserva confirmada",
    field_name: "Nombre completo", field_email: "Correo electrónico", field_phone: "Número de teléfono", field_message: "Mensaje",
    field_checkin: "Entrada", field_checkout: "Salida", field_guests: "Huéspedes",
    btn_continue: "Continuar", btn_back: "Atrás", btn_pay: "Pagar ahora", btn_send: "Enviar", btn_done: "Listo", btn_retry: "Reintentar",
  },
  pt: {
    nav_residences: "Residências", nav_neighbourhood: "Bairro", nav_contact: "Contato", nav_book: "Reservar",
    hero_eyebrow: "Asaba, Estado de Delta — Nigéria", hero_title_1: "Quatro Residências", hero_title_2: "À Sua Escolha",
    hero_sub: "Viva o auge do luxo em Asaba. Residências meticulosamente preparadas onde cada detalhe fala de refinamento.",
    hero_cta: "Ver residências", hero_cta2: "Fazer uma pergunta",
    sec_apartments: "Nossas residências", sec_why: "Por que a Accent Homes", sec_experiences: "Experiências em Asaba",
    sec_testimonials: "O que dizem os nossos hóspedes", sec_neighbourhood: "O que há por perto", sec_lagos: "Lagos, em breve", sec_contact: "Fale connosco",
    apt_view: "Ver residência →", apt_available: "Disponível", apt_booked: "Já reservado", apt_per_night: "/ noite",
    footer_site: "Site", footer_legal: "Legal", footer_residences: "Residências", footer_neighbourhood: "Bairro",
    footer_lagos: "Lagos (em breve)", footer_help: "Ajuda", footer_privacy: "Política de privacidade", footer_terms: "Termos e condições",
    footer_house_rules: "Regras da casa", footer_cancellation: "Política de cancelamento", footer_faqs: "Perguntas frequentes",
    footer_rights: "Todos os direitos reservados.",
    currency_label: "Moeda", language_label: "Idioma",
    booking_step: "Passo {n} de 3", booking_details: "Os seus dados", booking_review: "Rever e pagar", booking_pay: "Pagamento", booking_confirmed: "Reserva confirmada",
    field_name: "Nome completo", field_email: "Endereço de e-mail", field_phone: "Número de telefone", field_message: "Mensagem",
    field_checkin: "Entrada", field_checkout: "Saída", field_guests: "Hóspedes",
    btn_continue: "Continuar", btn_back: "Voltar", btn_pay: "Pagar agora", btn_send: "Enviar", btn_done: "Concluído", btn_retry: "Tentar novamente",
  },
  ar: {
    nav_residences: "المساكن", nav_neighbourhood: "الحي", nav_contact: "تواصل", nav_book: "احجز إقامة",
    hero_eyebrow: "أساba، ولاية دلتا — نيجيريا", hero_title_1: "أربعة منازل", hero_title_2: "اختر ما يناسبك",
    hero_sub: "عِش قمة الفخامة في أساba. مساكن مجهزة بعناية فائقة حيث يعكس كل تفصيل رقيًا استثنائيًا.",
    hero_cta: "تصفح المساكن", hero_cta2: "اطرح سؤالاً",
    sec_apartments: "مساكننا", sec_why: "لماذا أكسنت هومز", sec_experiences: "تجارب في أساba",
    sec_testimonials: "آراء ضيوفنا", sec_neighbourhood: "ما حولك", sec_lagos: "لاغوس، قريبًا", sec_contact: "تواصل معنا",
    apt_view: "عرض المسكن ←", apt_available: "متاح", apt_booked: "محجوز حاليًا", apt_per_night: "/ ليلة",
    footer_site: "الموقع", footer_legal: "قانوني", footer_residences: "المساكن", footer_neighbourhood: "الحي",
    footer_lagos: "لاغوس (قريبًا)", footer_help: "مساعدة", footer_privacy: "سياسة الخصوصية", footer_terms: "الشروط والأحكام",
    footer_house_rules: "قواعد المنزل", footer_cancellation: "سياسة الإلغاء", footer_faqs: "الأسئلة الشائعة",
    footer_rights: "جميع الحقوق محفوظة.",
    currency_label: "العملة", language_label: "اللغة",
    booking_step: "الخطوة {n} من 3", booking_details: "بياناتك", booking_review: "المراجعة والدفع", booking_pay: "الدفع", booking_confirmed: "تم تأكيد الحجز",
    field_name: "الاسم الكامل", field_email: "البريد الإلكتروني", field_phone: "رقم الهاتف", field_message: "رسالة",
    field_checkin: "تسجيل الوصول", field_checkout: "تسجيل المغادرة", field_guests: "الضيوف",
    btn_continue: "متابعة إلى المراجعة", btn_back: "رجوع", btn_pay: "ادفع الآن", btn_send: "إرسال الاستفسار", btn_done: "تم", btn_retry: "إعادة المحاولة",
  },
  zh: {
    nav_residences: "住宅", nav_neighbourhood: "周边", nav_contact: "联系我们", nav_book: "立即预订",
    hero_eyebrow: "尼日利亚 · 三角洲州 · 阿萨巴", hero_title_1: "四座臻宅", hero_title_2: "任您挑选",
    hero_sub: "在阿萨巴体验极致奢华。每一处细节都经过精心打磨，尽显非凡格调。",
    hero_cta: "浏览住宅", hero_cta2: "咨询问题",
    sec_apartments: "我们的住宅", sec_why: "为何选择 Accent Homes", sec_experiences: "阿萨巴体验",
    sec_testimonials: "住客评价", sec_neighbourhood: "周边环境", sec_lagos: "拉各斯，即将推出", sec_contact: "联系我们",
    apt_view: "查看住宅 →", apt_available: "可预订", apt_booked: "已被预订", apt_per_night: "/ 晚",
    footer_site: "网站", footer_legal: "法律信息", footer_residences: "住宅", footer_neighbourhood: "周边",
    footer_lagos: "拉各斯（即将推出）", footer_help: "帮助", footer_privacy: "隐私政策", footer_terms: "条款与条件",
    footer_house_rules: "入住须知", footer_cancellation: "取消政策", footer_faqs: "常见问题",
    footer_rights: "版权所有。",
    currency_label: "货币", language_label: "语言",
    booking_step: "第 {n} 步，共 3 步", booking_details: "您的信息", booking_review: "核对并支付", booking_pay: "支付", booking_confirmed: "预订已确认",
    field_name: "姓名", field_email: "电子邮箱", field_phone: "电话号码", field_message: "留言",
    field_checkin: "入住", field_checkout: "退房", field_guests: "入住人数",
    btn_continue: "继续核对", btn_back: "返回", btn_pay: "立即支付", btn_send: "发送咨询", btn_done: "完成", btn_retry: "重试",
  },
  yo: {
    nav_residences: "Ilé", nav_neighbourhood: "Àgbègbè", nav_contact: "Kàn sí wa", nav_book: "Dá ibùgbé sílẹ̀",
    hero_eyebrow: "Asaba, Delta State — Nàìjíríà", hero_title_1: "Ilé Mẹ́rin", hero_title_2: "Tirẹ ni láti yàn",
    hero_sub: "Jẹ́ ara ìgbádùn àgbàyanu ní Asaba. Àwọn ilé tí a ṣe lọ́nà amọ̀nà, tí gbogbo kúlẹ̀kúlẹ̀ rẹ̀ ń sọ̀rọ̀ dídára.",
    hero_cta: "Wo àwọn ilé", hero_cta2: "Béèrè ìbéèrè",
    sec_apartments: "Àwọn ilé wa", sec_why: "Ìdí tí o fi yẹ kó o yan Accent Homes", sec_experiences: "Ìrírí ní Asaba",
    sec_testimonials: "Ohun tí àwọn àlejò wa sọ", sec_neighbourhood: "Ohun tó yí ọ ká", sec_lagos: "Lagos, ń bọ̀", sec_contact: "Bá wa sọ̀rọ̀",
    apt_view: "Wo ilé →", apt_available: "Ó wà", apt_booked: "A ti dá sílẹ̀", apt_per_night: "/ òru kan",
    footer_site: "Ojú-òpó", footer_legal: "Òfin", footer_residences: "Ilé", footer_neighbourhood: "Àgbègbè",
    footer_lagos: "Lagos (ń bọ̀)", footer_help: "Ìrànlọ́wọ́", footer_privacy: "Ìlànà ìpamọ́", footer_terms: "Àwọn ọ̀rọ̀ àti ìpò",
    footer_house_rules: "Òfin ilé", footer_cancellation: "Ìlànà ìfagilé", footer_faqs: "Àwọn ìbéèrè",
    footer_rights: "Gbogbo ẹ̀tọ́ ni a dáàbò bò.",
    currency_label: "Owó", language_label: "Èdè",
    booking_step: "Ìgbésẹ̀ {n} nínú 3", booking_details: "Àlàyé rẹ", booking_review: "Yẹ̀wò kí o sì sanwó", booking_pay: "Sísanwó", booking_confirmed: "Ìdásílẹ̀ ti fi ọwọ́ sí",
    field_name: "Orúkọ kíkún", field_email: "Àdírẹ́sì ímeèlì", field_phone: "Nọ́mbà fóònù", field_message: "Ìfiránṣẹ́",
    field_checkin: "Ọjọ́ wíwọlé", field_checkout: "Ọjọ́ jíjáde", field_guests: "Àlejò",
    btn_continue: "Tẹ̀síwájú", btn_back: "Padà", btn_pay: "Sanwó nísisìyí", btn_send: "Fi ránṣẹ́", btn_done: "Parí", btn_retry: "Túnṣe",
  },
  ig: {
    nav_residences: "Ụlọ", nav_neighbourhood: "Agbata obi", nav_contact: "Kpọtụrụ anyị", nav_book: "Debe ọnọdụ",
    hero_eyebrow: "Asaba, Delta State — Naịjịrịa", hero_title_1: "Ụlọ Anọ", hero_title_2: "Nke gị ka ị họrọ",
    hero_sub: "Nwee ahụmahụ ịma mma kacha elu na Asaba. Ụlọ ndị e ji nlezianya mejupụta, nke akụkụ ya niile na-egosi ịdị elu.",
    hero_cta: "Lelee ụlọ", hero_cta2: "Jụọ ajụjụ",
    sec_apartments: "Ụlọ anyị", sec_why: "Ihe mere Accent Homes ji mma", sec_experiences: "Ahụmahụ na Asaba",
    sec_testimonials: "Ihe ndị ọbịa anyị kwuru", sec_neighbourhood: "Ihe gbara gburugburu", sec_lagos: "Lagos, na-abịa", sec_contact: "Kpọtụrụ anyị",
    apt_view: "Lee ụlọ →", apt_available: "Dị", apt_booked: "Edobela ya", apt_per_night: "/ abalị",
    footer_site: "Weebụsaịtị", footer_legal: "Iwu", footer_residences: "Ụlọ", footer_neighbourhood: "Agbata obi",
    footer_lagos: "Lagos (na-abịa)", footer_help: "Enyemaka", footer_privacy: "Amụma nzuzo", footer_terms: "Usoro na ọnọdụ",
    footer_house_rules: "Iwu ụlọ", footer_cancellation: "Amụma mkagbu", footer_faqs: "Ajụjụ a na-ajụkarị",
    footer_rights: "Ikike niile echedoro.",
    currency_label: "Ego", language_label: "Asụsụ",
    booking_step: "Nzọụkwụ {n} nke 3", booking_details: "Nkọwa gị", booking_review: "Nyochaa ma kwụọ ụgwọ", booking_pay: "Ịkwụ ụgwọ", booking_confirmed: "Edobela ọnọdụ",
    field_name: "Aha zuru ezu", field_email: "Adreesị email", field_phone: "Nọmba ekwentị", field_message: "Ozi",
    field_checkin: "Mbata", field_checkout: "Mpụ", field_guests: "Ndị ọbịa",
    btn_continue: "Gaa n'ihu na nyocha", btn_back: "Laghachi", btn_pay: "Kwụọ ụgwọ ugbu a", btn_send: "Ziga ajụjụ", btn_done: "Emechaala", btn_retry: "Nwaa ọzọ",
  },
  ha: {
    nav_residences: "Gidaje", nav_neighbourhood: "Unguwa", nav_contact: "Tuntuɓe mu", nav_book: "Yi ajiya",
    hero_eyebrow: "Asaba, Jihar Delta — Najeriya", hero_title_1: "Gidaje Hudu", hero_title_2: "Naka ne ka zaɓa",
    hero_sub: "Ji daɗin zaman alfarma a Asaba. Gidajen da aka tsara da kyau, inda kowane daki-daki ke nuna inganci.",
    hero_cta: "Duba gidaje", hero_cta2: "Yi tambaya",
    sec_apartments: "Gidajenmu", sec_why: "Me yasa Accent Homes", sec_experiences: "Abubuwan more rayuwa a Asaba",
    sec_testimonials: "Abin da baƙinmu suka ce", sec_neighbourhood: "Abin da ke kewaye da kai", sec_lagos: "Lagos, yana zuwa", sec_contact: "Tuntuɓe mu",
    apt_view: "Duba gida →", apt_available: "Akwai", apt_booked: "An riga an yi ajiya", apt_per_night: "/ dare",
    footer_site: "Shafi", footer_legal: "Doka", footer_residences: "Gidaje", footer_neighbourhood: "Unguwa",
    footer_lagos: "Lagos (yana zuwa)", footer_help: "Taimako", footer_privacy: "Manufar sirri", footer_terms: "Sharuɗɗa da ka'idoji",
    footer_house_rules: "Ka'idojin gida", footer_cancellation: "Manufar soke ajiya", footer_faqs: "Tambayoyin da ake yawan yi",
    footer_rights: "An tanadi duk haƙƙoƙi.",
    currency_label: "Kuɗi", language_label: "Harshe",
    booking_step: "Mataki {n} na 3", booking_details: "Bayananka", booking_review: "Duba sannan ka biya", booking_pay: "Biya", booking_confirmed: "An tabbatar da ajiya",
    field_name: "Cikakken suna", field_email: "Adireshin imel", field_phone: "Lambar waya", field_message: "Saƙo",
    field_checkin: "Isowa", field_checkout: "Ficewa", field_guests: "Baƙi",
    btn_continue: "Ci gaba zuwa dubawa", btn_back: "Komawa baya", btn_pay: "Biya yanzu", btn_send: "Aika tambaya", btn_done: "An gama", btn_retry: "Sake gwadawa",
  },
};

interface I18nContextValue {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = "ah_lang";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LangCode | null;
      if (saved && DICT[saved]) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client hydration, not a reactive sync
        setLangState(saved);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = LANG_META[lang].dir;
  }, [lang]);

  function setLang(l: LangCode) {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }

  function t(key: string, vars?: Record<string, string | number>): string {
    let str = DICT[lang][key] ?? DICT.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(`{${k}}`, String(v));
      }
    }
    return str;
  }

  return (
    <I18nContext.Provider value={{ lang, setLang, t, dir: LANG_META[lang].dir }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
