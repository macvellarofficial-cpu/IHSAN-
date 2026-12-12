export type SupportedLocale = 'en' | 'fr' | 'sw' | 'lg' | 'ar' | 'es' | 'de';

export const DEFAULT_LOCALE: SupportedLocale = 'en';

export type RouteKey =
  | 'home'
  | 'about'
  | 'programs'
  | 'projects'
  | 'where-we-work'
  | 'get-involved'
  | 'news-stories'
  | 'transparency'
  | 'safeguarding'
  | 'contact'
  | 'privacy-policy'
  | 'terms-of-use'
  | 'donation-policy'
  | 'complaints-policy'
  | 'admin';

export interface LocaleMeta {
  code: SupportedLocale;
  shortCode: string;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
  ogLocale: string;
  hreflang: string;
  countryHint: string;
}

export const SUPPORTED_LOCALES: readonly LocaleMeta[] = [
  {
    code: 'en',
    shortCode: 'EN',
    nativeName: 'English',
    englishName: 'English',
    dir: 'ltr',
    ogLocale: 'en_UG',
    hreflang: 'en',
    countryHint: 'International / Uganda'
  },
  {
    code: 'fr',
    shortCode: 'FR',
    nativeName: 'Français',
    englishName: 'French',
    dir: 'ltr',
    ogLocale: 'fr_FR',
    hreflang: 'fr',
    countryHint: 'Francophone'
  },
  {
    code: 'sw',
    shortCode: 'SW',
    nativeName: 'Kiswahili',
    englishName: 'Swahili',
    dir: 'ltr',
    ogLocale: 'sw_UG',
    hreflang: 'sw',
    countryHint: 'East Africa'
  },
  {
    code: 'lg',
    shortCode: 'LG',
    nativeName: 'Luganda',
    englishName: 'Luganda',
    dir: 'ltr',
    ogLocale: 'lg_UG',
    hreflang: 'lg',
    countryHint: 'Central Uganda'
  },
  {
    code: 'ar',
    shortCode: 'AR',
    nativeName: 'العربية',
    englishName: 'Arabic',
    dir: 'rtl',
    ogLocale: 'ar_AR',
    hreflang: 'ar',
    countryHint: 'RTL · Arabic'
  },
  {
    code: 'es',
    shortCode: 'ES',
    nativeName: 'Español',
    englishName: 'Spanish',
    dir: 'ltr',
    ogLocale: 'es_ES',
    hreflang: 'es',
    countryHint: 'Hispanohablante'
  },
  {
    code: 'de',
    shortCode: 'DE',
    nativeName: 'Deutsch',
    englishName: 'German',
    dir: 'ltr',
    ogLocale: 'de_DE',
    hreflang: 'de',
    countryHint: 'Deutschsprachig'
  }
] as const;

export const LOCALE_MAP: Record<SupportedLocale, LocaleMeta> = {
  en: SUPPORTED_LOCALES[0],
  fr: SUPPORTED_LOCALES[1],
  sw: SUPPORTED_LOCALES[2],
  lg: SUPPORTED_LOCALES[3],
  ar: SUPPORTED_LOCALES[4],
  es: SUPPORTED_LOCALES[5],
  de: SUPPORTED_LOCALES[6]
};

export const ROUTE_SEGMENTS: Record<RouteKey, string> = {
  home: '',
  about: 'about',
  programs: 'programs',
  projects: 'projects',
  'where-we-work': 'where-we-work',
  'get-involved': 'get-involved',
  'news-stories': 'news-stories',
  transparency: 'transparency',
  safeguarding: 'safeguarding',
  contact: 'contact',
  'privacy-policy': 'privacy-policy',
  'terms-of-use': 'terms-of-use',
  'donation-policy': 'donation-policy',
  'complaints-policy': 'complaints-policy',
  admin: 'admin'
};

export const INDEXABLE_PUBLIC_ROUTES: readonly RouteKey[] = [
  'home',
  'about',
  'programs',
  'projects',
  'where-we-work',
  'get-involved',
  'news-stories',
  'transparency',
  'safeguarding',
  'contact',
  'privacy-policy',
  'terms-of-use',
  'donation-policy',
  'complaints-policy'
];

export function isSupportedLocale(value: string): value is SupportedLocale {
  return value === 'en' || value === 'fr' || value === 'sw' || value === 'lg' || value === 'ar' || value === 'es' || value === 'de';
}

export function getLocaleMeta(locale: SupportedLocale): LocaleMeta {
  return LOCALE_MAP[locale] || LOCALE_MAP.en;
}

export interface ParsedRouteInfo {
  locale: SupportedLocale;
  routeKey: RouteKey;
  articleSlug?: string;
  hasExplicitLocalePrefix: boolean;
}

const SEGMENT_TO_ROUTE: Record<string, RouteKey> = {
  '': 'home',
  about: 'about',
  programs: 'programs',
  projects: 'projects',
  'where-we-work': 'where-we-work',
  'get-involved': 'get-involved',
  'news-stories': 'news-stories',
  transparency: 'transparency',
  safeguarding: 'safeguarding',
  contact: 'contact',
  'privacy-policy': 'privacy-policy',
  'terms-of-use': 'terms-of-use',
  'donation-policy': 'donation-policy',
  'complaints-policy': 'complaints-policy',
  admin: 'admin'
};

export function parseLocalizedPath(pathname: string): ParsedRouteInfo {
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0];
  const segments = cleanPath.split('/').filter(Boolean);

  if (segments.length === 0) {
    return { locale: DEFAULT_LOCALE, routeKey: 'home', hasExplicitLocalePrefix: false };
  }

  let locale: SupportedLocale = DEFAULT_LOCALE;
  let hasExplicitLocalePrefix = false;
  let restSegments = segments;

  const firstLower = segments[0].toLowerCase();
  if (firstLower === 'en') {
    locale = 'en';
    hasExplicitLocalePrefix = true;
    restSegments = segments.slice(1);
  } else if (isSupportedLocale(firstLower)) {
    locale = firstLower;
    hasExplicitLocalePrefix = true;
    restSegments = segments.slice(1);
  }

  if (restSegments.length === 0) {
    return { locale, routeKey: 'home', hasExplicitLocalePrefix };
  }

  const routeSegment = restSegments[0].toLowerCase();
  const matchedRoute = SEGMENT_TO_ROUTE[routeSegment];

  if (!matchedRoute) {
    return { locale, routeKey: 'home', hasExplicitLocalePrefix };
  }

  if (matchedRoute === 'news-stories' && restSegments.length > 1) {
    return {
      locale,
      routeKey: 'news-stories',
      articleSlug: decodeURIComponent(restSegments[1]),
      hasExplicitLocalePrefix
    };
  }

  return {
    locale,
    routeKey: matchedRoute,
    hasExplicitLocalePrefix
  };
}

export function buildLocalizedPath(
  routeKey: RouteKey,
  locale: SupportedLocale,
  articleSlug?: string
): string {
  const baseSegment = ROUTE_SEGMENTS[routeKey] ?? '';
  const slugPart = routeKey === 'news-stories' && articleSlug ? `/${encodeURIComponent(articleSlug)}` : '';
  const suffix = baseSegment ? `/${baseSegment}${slugPart}` : '';

  if (routeKey === 'admin') {
    return '/admin';
  }

  if (locale === DEFAULT_LOCALE) {
    return suffix || '/';
  }

  return `/${locale}${suffix}`;
}

export function normalizeBaseUrl(rawUrl: string): string {
  return (rawUrl || 'https://albernathchildrensfoundation.org').replace(/\/+$/, '');
}

export interface RouteSeoEntry {
  title: string;
  description: string;
  keywords: string;
}

type LocalizedRouteSeoTable = Record<SupportedLocale, Record<RouteKey, RouteSeoEntry>>;

export const LOCALIZED_SEO_TABLE: LocalizedRouteSeoTable = {
  en: {
    home: {
      title: "Albernath Children's Foundation | Children's Charity in Uganda",
      description:
        "Albernath Children's Foundation is a Kampala-based humanitarian NGO supporting vulnerable children in Uganda through education, food relief, clean water, healthcare and safeguarding.",
      keywords:
        'children charity Uganda, NGO Kampala, vulnerable children Uganda, food relief Karamoja, clean water Uganda, education charity Uganda'
    },
    about: {
      title: "About Us & Founders | Albernath Children's Foundation",
      description:
        "Founded in 2019 in Lubowa, Kampala by Mr. Ssebandeke Nathan and Mr. Mawejje Herbert to uplift orphans, refugees and underserved children across Uganda.",
      keywords: 'About Albernath, Uganda NGO founders, Kampala child charity, Lubowa foundation'
    },
    programs: {
      title: "Our 8 Humanitarian Programs | Albernath Children's Foundation",
      description:
        'Explore our 8 child-centered humanitarian programs: child protection, education kits, food security, emergency relief, health, WASH clean water, refugee support and winter aid.',
      keywords: 'Uganda humanitarian programs, child protection Uganda, clean water boreholes, education kits'
    },
    projects: {
      title: "Humanitarian Projects & Appeals | Albernath Children's Foundation",
      description:
        'Support verified humanitarian projects and emergency appeals in Kampala, Karamoja and West Nile refugee settlements with live progress tracking.',
      keywords: 'Karamoja drought relief, Uganda emergency appeals, donate to Uganda children projects'
    },
    'where-we-work': {
      title: "Where We Work in Uganda | Albernath Children's Foundation",
      description:
        'See how our Lubowa headquarters coordinates field relief across Kampala, Karamoja, Northern Uganda, and West Nile refugee-hosting communities.',
      keywords: 'Kampala NGO, Karamoja humanitarian aid, Bidi Bidi refugee support, Yumbe Uganda'
    },
    'get-involved': {
      title: "Get Involved, Volunteer & Partner | Albernath Foundation",
      description:
        'Volunteer in Uganda, launch a mosque or institutional charity partnership, or sponsor a life-changing child welfare project with Albernath.',
      keywords: 'volunteer Uganda NGO, charity partnership Uganda, zakat sadaqah clean water Uganda'
    },
    'news-stories': {
      title: "News, Field Reports & Stories of Hope | Albernath Foundation",
      description:
        'Read verified field dispatches, humanitarian reports, and dignified Stories of Hope from across Uganda and refugee-hosting districts.',
      keywords: 'Uganda charity news, humanitarian field reports, Karamoja stories of hope'
    },
    transparency: {
      title: "Transparency, Audits & NGO Policies | Albernath Foundation",
      description:
        'Review our Uganda NGO registration credentials, annual financial audits, fund allocation breakdown, and official governance policy library.',
      keywords: 'Uganda NGO transparency, charity financial audit Uganda, fund allocation accountability'
    },
    safeguarding: {
      title: "Child Protection & Safeguarding Policy | Albernath Foundation",
      description:
        'Read our zero-tolerance Child Safeguarding Charter and access our confidential 24/7 reporting channel managed from Kampala, Uganda.',
      keywords: 'child safeguarding policy Uganda, NGO child protection reporting, whistleblowing desk'
    },
    contact: {
      title: "Contact Kampala Head Office | Albernath Children's Foundation",
      description:
        'Contact Albernath Children’s Foundation in Lubowa, Kampala by phone, WhatsApp, email or direct message for donor, volunteer and partner inquiries.',
      keywords: 'contact Albernath Foundation, Lubowa Kampala NGO phone, Uganda charity WhatsApp'
    },
    'privacy-policy': {
      title: "Privacy & Data Protection Policy | Albernath Foundation",
      description:
        'Learn how Albernath Children’s Foundation protects donor, volunteer, and beneficiary privacy under Uganda data protection law.',
      keywords: 'NGO privacy policy Uganda, donor data protection, child media dignity'
    },
    'terms-of-use': {
      title: "Website Terms of Use | Albernath Children's Foundation",
      description:
        'Official Terms of Use governing access to the digital platform of Albernath Children’s Foundation in Uganda.',
      keywords: 'Albernath terms of use, Uganda NGO legal compliance'
    },
    'donation-policy': {
      title: "Donation & Refund Policy | Albernath Children's Foundation",
      description:
        'Understand dedicated fund allocation, instant official charitable receipts, and donation error resolution at Albernath Children’s Foundation.',
      keywords: 'donation refund policy, official charity receipt Uganda, dedicated fund allocation'
    },
    'complaints-policy': {
      title: "Complaints & Whistleblower Procedure | Albernath Foundation",
      description:
        'How donors, community members, and partners can safely file confidential complaints or safeguarding reports with full accountability.',
      keywords: 'NGO complaints procedure Uganda, whistleblower policy Kampala'
    },
    admin: {
      title: "Admin & CMS Portal | Albernath Children's Foundation",
      description: 'Internal staff administration portal for Albernath Children’s Foundation.',
      keywords: 'Albernath admin portal'
    }
  },
  fr: {
    home: {
      title: 'Fondation Albernath pour les Enfants | ONG Humanitaire en Ouganda',
      description:
        "Organisation humanitaire basée à Kampala soutenant les enfants vulnérables en Ouganda : éducation, aide alimentaire, eau potable, santé et protection de l'enfance.",
      keywords:
        'association enfants Ouganda, ONG Kampala, aide humanitaire Ouganda, eau potable Ouganda, parrainage éducation'
    },
    about: {
      title: 'À Propos & Fondateurs | Fondation Albernath pour les Enfants',
      description:
        'Fondée en 2019 à Lubowa, Kampala par M. Ssebandeke Nathan et M. Mawejje Herbert pour protéger les orphelins et familles déplacées en Ouganda.',
      keywords: 'à propos Fondation Albernath, ONG Ouganda fondateurs, aide humanitaire Kampala'
    },
    programs: {
      title: 'Nos 8 Programmes Humanitaires | Fondation Albernath',
      description:
        "Découvrez nos 8 programmes : protection de l'enfance, kits scolaires, sécurité alimentaire, urgence, santé communautaire, eau potable WASH et soutien aux réfugiés.",
      keywords: 'programmes humanitaires Ouganda, protection enfant, eau potable WASH, aide alimentaire'
    },
    projects: {
      title: 'Projets & Appels Urgents | Fondation Albernath',
      description:
        'Soutenez des projets humanitaires vérifiés à Kampala, au Karamoja et dans les camps de réfugiés avec suivi transparent des dons.',
      keywords: 'projets humanitaires Ouganda, urgence Karamoja, faire un don Ouganda'
    },
    'where-we-work': {
      title: "Zones d'Intervention en Ouganda | Fondation Albernath",
      description:
        "De notre siège de Lubowa à Kampala jusqu'au Karamoja, au Nord de l'Ouganda et aux communautés d'accueil de réfugiés du Nil occidental.",
      keywords: 'ONG Kampala, aide Karamoja, réfugiés Nil occidental Ouganda'
    },
    'get-involved': {
      title: 'Agir, Bénévolat & Partenariats | Fondation Albernath',
      description:
        'Devenez bénévole, initiez un partenariat associatif ou institutionnel, ou financez un projet humanitaire durable en Ouganda.',
      keywords: 'bénévolat Ouganda, partenariat ONG Ouganda, don zakat sadaqah eau potable'
    },
    'news-stories': {
      title: "Actualités & Histoires d'Espoir | Fondation Albernath",
      description:
        'Lisez nos reportages de terrain vérifiés et nos récits dignes de transformation communautaire à travers tout l’Ouganda.',
      keywords: 'actualités humanitaires Ouganda, histoires espoir enfants, rapports de terrain'
    },
    transparency: {
      title: 'Transparence, Audits & Gouvernance | Fondation Albernath',
      description:
        'Consultez notre enregistrement officiel en Ouganda, nos audits financiers annuels, la répartition des fonds et nos politiques institutionnelles.',
      keywords: 'transparence ONG Ouganda, audit financier association, gestion des dons'
    },
    safeguarding: {
      title: "Protection de l'Enfance & Sauvegarde | Fondation Albernath",
      description:
        'Consultez notre charte de tolérance zéro et notre canal confidentiel de signalement géré depuis notre siège à Kampala.',
      keywords: "sauvegarde de l'enfance Ouganda, signalement confidentiel ONG, éthique humanitaire"
    },
    contact: {
      title: 'Contacter le Siège à Kampala | Fondation Albernath',
      description:
        'Contactez la Fondation Albernath à Lubowa, Kampala par téléphone, WhatsApp, e-mail ou formulaire direct pour tout don ou partenariat.',
      keywords: 'contact Fondation Albernath, bureau Kampala Ouganda, WhatsApp ONG'
    },
    'privacy-policy': {
      title: 'Politique de Confidentialité | Fondation Albernath',
      description:
        'Découvrez comment la Fondation Albernath protège les données des donateurs, bénévoles et bénéficiaires selon la loi ougandaise.',
      keywords: 'confidentialité données donateurs, protection vie privée enfants Ouganda'
    },
    'terms-of-use': {
      title: "Conditions d'Utilisation | Fondation Albernath",
      description:
        "Conditions générales régissant l'utilisation de la plateforme numérique officielle de la Fondation Albernath pour les Enfants.",
      keywords: "conditions d'utilisation ONG, mentions légales Fondation Albernath"
    },
    'donation-policy': {
      title: 'Politique de Dons & Remboursements | Fondation Albernath',
      description:
        'Allocation dédiée des dons, reçus fiscaux instantanés et procédure de réclamation pour les contributions humanitaires.',
      keywords: 'politique de don Ouganda, reçu officiel charité, remboursement don'
    },
    'complaints-policy': {
      title: "Procédure de Plaintes & d'Alerte | Fondation Albernath",
      description:
        'Canal sécurisé permettant aux donateurs, partenaires et communautés de signaler tout manquement en toute confidentialité.',
      keywords: 'procédure plaintes ONG, lanceur alerte humanitaire Ouganda'
    },
    admin: {
      title: 'Portail Administration | Fondation Albernath',
      description: 'Portail interne de gestion pour le personnel de la Fondation Albernath.',
      keywords: 'administration Albernath'
    }
  },
  sw: {
    home: {
      title: 'Albernath Foundation | Shirika la Watoto Nchini Uganda',
      description:
        'Shirika la kibinadamu la Kampala linalosaidia watoto walio katika mazingira magumu nchini Uganda kupitia elimu, chakula, maji safi, afya na ulinzi wa mtoto.',
      keywords: 'msaada wa watoto Uganda, NGO Kampala, maji safi Uganda, elimu ya watoto'
    },
    about: {
      title: 'Kuhusu Sisi na Waanzilishi | Albernath Foundation',
      description:
        'Ilianzishwa mwaka 2019 Lubowa, Kampala na Bw. Ssebandeke Nathan na Bw. Mawejje Herbert ili kuwapa matumaini mayatima na familia zisizojiweza.',
      keywords: 'kuhusu Albernath, waanzilishi NGO Uganda, shirika la Lubowa Kampala'
    },
    programs: {
      title: 'Programu Zetu 8 za Kibinadamu | Albernath Foundation',
      description:
        'Gundua programu zetu 8 za kulinda watoto, vifaa vya shule, chakula, misaada ya dharura, afya ya jamii, maji safi na wakimbizi.',
      keywords: 'programu za watoto Uganda, ulinzi wa mtoto, miradi ya maji safi Uganda'
    },
    projects: {
      title: 'Miradi na Maombi ya Dharura | Albernath Foundation',
      description:
        'Unga mkono miradi iliyohakikiwa Kampala, Karamoja na kambi za wakimbizi za West Nile kwa uwazi kamili wa maendeleo.',
      keywords: 'miradi ya msaada Karamoja, changia watoto Uganda, msaada wa ukame'
    },
    'where-we-work': {
      title: 'Tunapofanyia Kazi Uganda | Albernath Foundation',
      description:
        'Kutoka makao makuu Lubowa, Kampala hadi Karamoja, Kaskazini mwa Uganda na jamii zinazohifadhi wakimbizi.',
      keywords: 'ramani ya miradi Uganda, Karamoja, wakimbizi West Nile'
    },
    'get-involved': {
      title: 'Shiriki Nasi, Jitolee na Ushirikiano | Albernath',
      description:
        'Jitolee Uganda, anzisha ushirikiano wa misikiti, shule au taasisi, au fadhili mradi wa kusaidia watoto.',
      keywords: 'kujitolea Uganda, ushirikiano wa NGO, sadaka na zakat Uganda'
    },
    'news-stories': {
      title: 'Habari, Ripoti za Uga na Hadithi za Matumaini | Albernath',
      description:
        'Soma taarifa za moja kwa moja za misaada na hadithi za mabadiliko ya kweli kwa watoto na jamii nchini Uganda.',
      keywords: 'habari za msaada Uganda, hadithi za matumaini, ripoti za kibinadamu'
    },
    transparency: {
      title: 'Uwazi, Ukaguzi na Sera | Albernath Foundation',
      description:
        'Kagua usajili wetu rasmi wa NGO Uganda, ukaguzi wa fedha wa kila mwaka, mgawanyo wa michango na sera za utawala.',
      keywords: 'uwazi wa NGO Uganda, ukaguzi wa fedha, mgawanyo wa michango'
    },
    safeguarding: {
      title: 'Sera ya Ulinzi na Usalama wa Mtoto | Albernath Foundation',
      description:
        'Soma mkataba wetu wa kutovumilia unyanyasaji wa watoto na utumie njia ya siri kuripoti wasiwasi wowote Kampala.',
      keywords: 'ulinzi wa mtoto Uganda, kuripoti kwa siri, sera ya usalama'
    },
    contact: {
      title: 'Wasiliana na Ofisi Kuu Kampala | Albernath Foundation',
      description:
        'Wasiliana na Albernath Foundation Lubowa, Kampala kwa simu, WhatsApp, barua pepe au ujumbe wa moja kwa moja.',
      keywords: 'mawasiliano Albernath, ofisi ya Kampala Uganda, WhatsApp msaada'
    },
    'privacy-policy': {
      title: 'Sera ya Faragha na Ulinzi wa Data | Albernath Foundation',
      description:
        'Jinsi Albernath inavyolinda taarifa binafsi za wafadhili, wajitoleaji na watoto kwa mujibu wa sheria ya Uganda.',
      keywords: 'sera ya faragha NGO Uganda, ulinzi wa data za wafadhili'
    },
    'terms-of-use': {
      title: 'Masharti ya Matumizi | Albernath Foundation',
      description:
        'Masharti rasmi yanayosimamia matumizi ya jukwaa la kidijitali la Albernath Children’s Foundation nchini Uganda.',
      keywords: 'masharti ya matumizi, sheria ya NGO Uganda'
    },
    'donation-policy': {
      title: 'Sera ya Michango na Marejesho | Albernath Foundation',
      description:
        'Maelezo ya mgawanyo wa michango, risiti rasmi za papo hapo na utaratibu wa kurekebisha makosa ya malipo.',
      keywords: 'sera ya michango, risiti ya hisani Uganda'
    },
    'complaints-policy': {
      title: 'Utaratibu wa Malalamiko | Albernath Foundation',
      description:
        'Njia salama na ya siri ya kuwasilisha malalamiko kuhusu ukiukaji wa maadili au huduma katika miradi yetu.',
      keywords: 'malalamiko NGO Uganda, kituo cha uadilifu'
    },
    admin: {
      title: 'Tovuti ya Usimamizi | Albernath Foundation',
      description: 'Mfumo wa ndani wa usimamizi kwa wafanyakazi wa Albernath.',
      keywords: 'admin Albernath'
    }
  },
  lg: {
    home: {
      title: "Albernath Children's Foundation | Obuyambi bw'Abaana mu Uganda",
      description:
        "Ekitongole ky'obwannakyewa mu Kampala ekikwasaganya obuyambi bw'abaana mu Uganda mu by'enjigiriza, emmere, amazzi amayonjo, ebyobulamu n'okukuuma abaana.",
      keywords: 'obuyambi bwabaana Uganda, NGO Kampala, ebyenjigiriza, amazzi amayonjo'
    },
    about: {
      title: "Ebikwata ku Ffe n'Abatandisi | Albernath Foundation",
      description:
        'Kyatandikibwawo mu 2019 e Lubowa, Kampala Mw. Ssebandeke Nathan ne Mw. Mawejje Herbert okuyamba bamulekwa n’abaana abali mu bwetaavu.',
      keywords: 'abatandisi ba Albernath, ekitongole kya Lubowa Kampala, obuyambi'
    },
    programs: {
      title: 'Enteekateeka Zaffe 8 | Albernath Foundation',
      description:
        "Laba enteekateeka zaffe munaana ez'okukuuma abaana, eby'okusoma, emmere, obujjanjabi, amazzi amayonjo n'okuyamba abanoonyi b'obubudamo.",
      keywords: 'enteekateeka za Albernath, okukuuma abaana Uganda, emmere ya Karamoja'
    },
    projects: {
      title: 'Pulogulamu n’Obuyambi bw’Amangu | Albernath Foundation',
      description:
        "Wagira pulogulamu zaffe ezigumidde mu Kampala, Karamoja n'enkambi z'abanoonyi b'obubudamo mu West Nile mu bwesimbu.",
      keywords: 'pulogulamu za Uganda, obuyambi bwa Karamoja, kuwaayo obuyambi'
    },
    'where-we-work': {
      title: 'Gye Tukolera mu Uganda | Albernath Foundation',
      description:
        'Okuva ku kitebe kyaffe ekikulu e Lubowa mu Kampala okutuuka e Karamoja, mu mambuka ga Uganda n’e West Nile.',
      keywords: 'Lubowa Kampala, Karamoja obuyambi, West Nile abanoonyi bobubudamo'
    },
    'get-involved': {
      title: 'Wetabeemu, Yamba oba Kolagana Naffe | Albernath Foundation',
      description:
        'Wewaayo ng’omukozi wa bwannakyewa, kolagana naffe ng’ekitongole oba omuzigiti, oba wagira pulogulamu y’abaana mu Uganda.',
      keywords: 'okwewaayo Uganda, enkolagana ya NGO, okudduukirira abaana'
    },
    'news-stories': {
      title: "Amawulire n'Emboozi z'Essuubi | Albernath Foundation",
      description:
        'Soma alipoota zaffe ez’omu nnimiro n’emboozi ezizzaamu essuubi eziva mu bitundu bya Uganda eby’enjawulo.',
      keywords: 'amawulire ga Albernath, emboozi zabaana Uganda, alipoota'
    },
    transparency: {
      title: "Obwerufu, Okubala Ebitabo n'Amateeka | Albernath Foundation",
      description:
        "Kebera obuwandiike bwaffe mu Uganda, alipoota z'ebitabo by'ensimbi ez'omwaka, n'engeri ssente z'obuyambi gye zigabanyizibwamu.",
      keywords: 'obwerufu bwa NGO Uganda, okubala ebitabo, amateeka gabaana'
    },
    safeguarding: {
      title: "Etteeka ly'Okukuuma n'Okulabirira Abaana | Albernath",
      description:
        'Soma ku nkola yaffe etakkiriza kutyoboola ddembe ly’omwana n’engeri y’okuloopa mu kyama e Kampala.',
      keywords: 'okukuuma abaana Uganda, okuloopa mu kyama, eddembe lyabaana'
    },
    contact: {
      title: "Tuukirira Ofiisi Enkulu e Kampala | Albernath Foundation",
      description:
        'Tuukirira Albernath e Lubowa mu Kampala ku ssimu, WhatsApp, yimeyilo oba obubaka obw’amangu.',
      keywords: 'okutuukirira Albernath, ofiisi ya Lubowa Kampala, WhatsApp'
    },
    'privacy-policy': {
      title: "Etteeka ly'Okukuuma Ebyama | Albernath Foundation",
      description:
        'Engeri Albernath gy’ekuumamu ebikwata ku bagabi b’obuyambi, abakozi ba bwannakyewa n’abaana mu Uganda.',
      keywords: 'okukuuma ebyama NGO Uganda, eddembe lyebikwata ku bantu'
    },
    'terms-of-use': {
      title: "Obukwakkulizo bw'Omukutu | Albernath Foundation",
      description:
        "Obukwakkulizo obufuga enkozesa y'omukutu omutongole ogwa Albernath Children's Foundation mu Uganda.",
      keywords: 'obukwakkulizo bwomukutu, amateeka ga Uganda'
    },
    'donation-policy': {
      title: "Enkola y'Obuyambi n'Okuzzaayo Ssente | Albernath",
      description:
        'Engeri obuyambi bwo gye bukozesebwa butereevu, lisiiti ez’amangu, n’engeri y’okugonjoola ensobi mu kusasula.',
      keywords: 'enkola yobuyambi Uganda, lisiiti yekitongole'
    },
    'complaints-policy': {
      title: "Enkola y'Okwemulugunya n'Okuloopa | Albernath",
      description:
        'Ekkubo ly’okuloopa mu kyama singa wabaawo okutyoboola empisa oba obulagajjavu mu mirimu gyaffe.',
      keywords: 'okwemulugunya NGO Uganda, obwesimbu'
    },
    admin: {
      title: 'Ekifo ky’Abaddukanya | Albernath Foundation',
      description: 'Ekifo ky’abakozi ba Albernath bokka.',
      keywords: 'admin Albernath'
    }
  },
  ar: {
    home: {
      title: 'مؤسسة ألبرناث للأطفال | جمعية إنسانية لدعم الأطفال في أوغندا',
      description:
        'مؤسسة إنسانية مقرها كمبالا تدعم الأطفال الأيتام والأسر المحتاجة في أوغندا عبر التعليم والإغاثة الغذائية والمياه النظيفة والرعاية الصحية وحماية الطفل.',
      keywords: 'مؤسسة أطفال أوغندا, جمعية خيرية كمبالا, سقيا الماء أوغندا, كفالة تعليم أوغندا'
    },
    about: {
      title: 'من نحن والمؤسسون | مؤسسة ألبرناث للأطفال',
      description:
        'تأسست عام 2019 في لوبوا بكمبالا على يد السيد سيبانديكي ناثان والسيد ماويجي هربرت لخدمة الأطفال الضعفاء واللاجئين في أوغندا.',
      keywords: 'عن مؤسسة ألبرناث, مؤسسو المؤسسة أوغندا, منظمة كمبالا الإنسانية'
    },
    programs: {
      title: 'برامجنا الإنسانية الثمانية | مؤسسة ألبرناث للأطفال',
      description:
        'تعرّف على برامجنا الثمانية: حماية الطفل، الحقائب المدرسية، الأمن الغذائي، الإغاثة العاجلة، الصحة المجتمعية، المياه النظيفة ودعم اللاجئين.',
      keywords: 'برامج إنسانية أوغندا, حماية الطفل, حفر آبار مياه أوغندا'
    },
    projects: {
      title: 'المشاريع والمناشدات العاجلة | مؤسسة ألبرناث للأطفال',
      description:
        'ساهم في مشاريع إنسانية موثقة في كمبالا وكاراموجا ومخيمات اللاجئين في غرب النيل مع متابعة مباشرة لنسب الإنجاز.',
      keywords: 'إغاثة كاراموجا, التبرع لأطفال أوغندا, مشاريع خيرية أوغندا'
    },
    'where-we-work': {
      title: 'مناطق عملنا في أوغندا | مؤسسة ألبرناث للأطفال',
      description:
        'من مقرنا الرئيسي في لوبوا بكمبالا إلى إقليم كاراموجا وشمال أوغندا ومجتمعات استضافة اللاجئين في غرب النيل.',
      keywords: 'عمل المؤسسة أوغندا, كاراموجا, لاجئون غرب النيل'
    },
    'get-involved': {
      title: 'شارك معنا وتطوع وشراكات | مؤسسة ألبرناث',
      description:
        'تطوع في أوغندا، أو أبرم شراكة مع المساجد والمؤسسات، أو اكفل مشروع مياه نظيفة أو إغاثة غذائية.',
      keywords: 'تطوع أوغندا, شراكة مساجد أوغندا, صدقة جارية زكاة أوغندا'
    },
    'news-stories': {
      title: 'الأخبار والتقارير الميدانية وقصص الأمل | مؤسسة ألبرناث',
      description:
        'اقرأ تقاريرنا الميدانية الموثقة وقصص الأمل الملهمة من قلب برامجنا الإنسانية في مختلف أقاليم أوغندا.',
      keywords: 'أخبار أوغندا الإنسانية, قصص أمل, تقارير ميدانية'
    },
    transparency: {
      title: 'الشفافية والتدقيق المالي والسياسات | مؤسسة ألبرناث',
      description:
        'اطلع على بيانات تسجيل المنظمة غير الحكومية في أوغندا، والتقارير المالية السنوية، وتوزيع التبرعات ومكتبة السياسات.',
      keywords: 'الشفافية المالية أوغندا, تدقيق سنوي جمعية خيرية'
    },
    safeguarding: {
      title: 'سياسة حماية الطفل وصونه | مؤسسة ألبرناث للأطفال',
      description:
        'اطلع على ميثاق عدم التسامح المطلق مع إيذاء الأطفال وقناة الإبلاغ السرية المتاحة على مدار الساعة من كمبالا.',
      keywords: 'حماية الطفل أوغندا, الإبلاغ السري, ميثاق حماية الأطفال'
    },
    contact: {
      title: 'اتصل بالمقر الرئيسي في كمبالا | مؤسسة ألبرناث',
      description:
        'تواصل مع مكتب مؤسسة ألبرناث في لوبوا بكمبالا عبر الهاتف أو واتساب أو البريد الإلكتروني لاستفسارات التبرع والشراكة.',
      keywords: 'اتصل بمؤسسة ألبرناث, عنوان كمبالا أوغندا, واتساب المؤسسة'
    },
    'privacy-policy': {
      title: 'سياسة الخصوصية وحماية البيانات | مؤسسة ألبرناث',
      description:
        'تعرف على التزام مؤسسة ألبرناث بحماية بيانات المتبرعين والمتطوعين وكرامة الأطفال وفق القوانين الأوغندية.',
      keywords: 'سياسة الخصوصية أوغندا, حماية بيانات المتبرعين'
    },
    'terms-of-use': {
      title: 'شروط استخدام الموقع | مؤسسة ألبرناث للأطفال',
      description:
        'الشروط والأحكام المنظمة لاستخدام المنصة الرقمية الرسمية لمؤسسة ألبرناث للأطفال في أوغندا.',
      keywords: 'شروط الاستخدام, اللوائح القانونية أوغندا'
    },
    'donation-policy': {
      title: 'سياسة التبرعات والاسترداد | مؤسسة ألبرناث للأطفال',
      description:
        'تفاصيل توجيه الأموال للمشاريع المحددة، وإيصالات التبرع الرسمية الفورية، ومعالجة أخطاء الدفع.',
      keywords: 'سياسة التبرع, إيصال خيري رسمي أوغندا'
    },
    'complaints-policy': {
      title: 'إجراءات الشكاوى والإبلاغ | مؤسسة ألبرناث للأطفال',
      description:
        'آلية آمنة وسرية لتقديم الشكاوى أو البلاغات الأخلاقية لمتابعة النزاهة والمساءلة في جميع البرامج.',
      keywords: 'تقديم شكوى, النزاهة والمساءلة أوغندا'
    },
    admin: {
      title: 'لوحة الإدارة ونظام المحتوى | مؤسسة ألبرناث',
      description: 'بوابة الإدارة الداخلية لموظفي مؤسسة ألبرناث للأطفال.',
      keywords: 'إدارة ألبرناث'
    }
  },
  es: {
    home: {
      title: "Albernath Children's Foundation | ONG Infantil en Uganda",
      description:
        'Organización humanitaria en Kampala dedicada a proteger a la infancia vulnerable en Uganda mediante educación, alimentos, agua limpia, salud y salvaguardia.',
      keywords: 'ONG infantil Uganda, ayuda humanitaria Kampala, agua potable Uganda, educación niños'
    },
    about: {
      title: 'Sobre Nosotros y Fundadores | Fundación Albernath',
      description:
        'Fundada en 2019 en Lubowa, Kampala por el Sr. Ssebandeke Nathan y el Sr. Mawejje Herbert para apoyar a huérfanos y familias desplazadas en Uganda.',
      keywords: 'sobre Albernath, fundadores ONG Uganda, fundación Kampala'
    },
    programs: {
      title: 'Nuestros 8 Programas Humanitarios | Fundación Albernath',
      description:
        'Descubre nuestros 8 programas: protección infantil, kits escolares, seguridad alimentaria, emergencia, salud comunitaria, agua potable WASH y refugiados.',
      keywords: 'programas humanitarios Uganda, protección infantil, pozos de agua Uganda'
    },
    projects: {
      title: 'Proyectos y Llamamientos Urgentes | Fundación Albernath',
      description:
        'Apoya proyectos verificados en Kampala, Karamoja y asentamientos de refugiados en West Nile con seguimiento transparente en tiempo real.',
      keywords: 'emergencia Karamoja, donar proyectos Uganda, ayuda alimentaria'
    },
    'where-we-work': {
      title: 'Dónde Trabajamos en Uganda | Fundación Albernath',
      description:
        'Desde nuestra sede en Lubowa, Kampala hasta Karamoja, el norte de Uganda y comunidades de acogida de refugiados en West Nile.',
      keywords: 'Kampala ONG, ayuda humanitaria Karamoja, refugiados West Nile'
    },
    'get-involved': {
      title: 'Participa, Voluntariado y Alianzas | Fundación Albernath',
      description:
        'Hazte voluntario en Uganda, crea una alianza institucional o escolar, o patrocina directamente un proyecto de agua o educación.',
      keywords: 'voluntariado Uganda, alianzas ONG, patrocinar proyecto Uganda'
    },
    'news-stories': {
      title: 'Noticias, Informes e Historias de Esperanza | Albernath',
      description:
        'Lee crónicas verificadas sobre el terreno, informes humanitarios e Historias de Esperanza redactadas junto a nuestros equipos en Uganda.',
      keywords: 'noticias humanitarias Uganda, historias de esperanza, crónicas Kampala'
    },
    transparency: {
      title: 'Transparencia, Auditorías y Políticas | Fundación Albernath',
      description:
        'Consulta nuestro registro oficial como ONG en Uganda, auditorías anuales, asignación de fondos y repositorio de políticas institucionales.',
      keywords: 'transparencia ONG Uganda, auditoría financiera, asignación de fondos'
    },
    safeguarding: {
      title: 'Política de Protección y Salvaguardia Infantil | Albernath',
      description:
        'Consulta nuestra carta de tolerancia cero y accede al canal confidencial de denuncias gestionado 24/7 desde Kampala.',
      keywords: 'protección infantil Uganda, denuncia confidencial ONG'
    },
    contact: {
      title: 'Contacto Oficina Central Kampala | Fundación Albernath',
      description:
        'Comunícate con la sede de Albernath en Lubowa, Kampala por teléfono, WhatsApp, correo electrónico o formulario directo.',
      keywords: 'contacto Fundación Albernath, sede Lubowa Kampala, WhatsApp ONG'
    },
    'privacy-policy': {
      title: 'Política de Privacidad y Datos | Fundación Albernath',
      description:
        'Cómo protege Albernath los datos de donantes, voluntarios y menores conforme a la legislación de protección de datos de Uganda.',
      keywords: 'política de privacidad Uganda, protección de datos donantes'
    },
    'terms-of-use': {
      title: 'Términos de Uso del Sitio | Fundación Albernath',
      description:
        'Condiciones oficiales que regulan el uso de la plataforma digital de Albernath Children’s Foundation en Uganda.',
      keywords: 'términos de uso, marco legal ONG Uganda'
    },
    'donation-policy': {
      title: 'Política de Donaciones y Reembolsos | Albernath',
      description:
        'Asignación dedicada de fondos, recibos benéficos instantáneos y resolución de incidencias en pagos.',
      keywords: 'política de donaciones, recibo benéfico Uganda'
    },
    'complaints-policy': {
      title: 'Procedimiento de Quejas y Denuncias | Albernath',
      description:
        'Mecanismo seguro y confidencial para presentar reclamaciones o reportes éticos ante la junta de gobierno.',
      keywords: 'procedimiento de quejas ONG, canal ético Uganda'
    },
    admin: {
      title: 'Portal de Administración | Fundación Albernath',
      description: 'Portal interno de administración para el equipo de Albernath.',
      keywords: 'admin Albernath'
    }
  },
  de: {
    home: {
      title: "Albernath Children's Foundation | Kinderhilfswerk in Uganda",
      description:
        'Humanitäre NGO in Kampala zum Schutz gefährdeter Kinder in Uganda durch Bildung, Ernährungshilfe, sauberes Wasser, Gesundheit und Kinderschutz.',
      keywords: 'Kinderhilfswerk Uganda, NGO Kampala, Trinkwasser Brunnen Uganda, Nothilfe Karamoja'
    },
    about: {
      title: 'Über Uns & Gründer | Albernath Children’s Foundation',
      description:
        '2019 in Lubowa, Kampala von Herrn Ssebandeke Nathan und Herrn Mawejje Herbert gegründet, um Waisen und vertriebene Familien in Uganda zu stärken.',
      keywords: 'über Albernath, NGO Gründer Uganda, Kinderstiftung Kampala'
    },
    programs: {
      title: 'Unsere 8 Humanitären Programme | Albernath Stiftung',
      description:
        'Entdecken Sie unsere 8 Programme: Kinderschutz, Schulbedarf, Ernährungssicherheit, Nothilfe, Gesundheit, sauberes Wasser (WASH) und Flüchtlingshilfe.',
      keywords: 'humanitäre Programme Uganda, Kinderschutz, sauberes Wasser WASH'
    },
    projects: {
      title: 'Projekte & Dringende Hilfsaufrufe | Albernath Stiftung',
      description:
        'Unterstützen Sie geprüfte Hilfsprojekte in Kampala, Karamoja und Geflüchtetensiedlungen mit transparenter Fortschrittsanzeige.',
      keywords: 'Dürrehilfe Karamoja, spenden Uganda Kinder, Hilfsprojekte Afrika'
    },
    'where-we-work': {
      title: 'Einsatzorte in Uganda | Albernath Children’s Foundation',
      description:
        'Von unserem Hauptsitz in Lubowa, Kampala bis nach Karamoja, Norduganda und in Aufnahmegemeinden für Geflüchtete im West-Nil-Gebiet.',
      keywords: 'Kampala NGO, Karamoja Einsatzgebiet, West-Nil Geflüchtete'
    },
    'get-involved': {
      title: 'Mitmachen, Ehrenamt & Partnerschaften | Albernath',
      description:
        'Engagieren Sie sich ehrenamtlich in Uganda, gründen Sie eine institutionelle Partnerschaft oder fördern Sie ein Wasser- oder Schulprojekt.',
      keywords: 'Ehrenamt Uganda, NGO Partnerschaft, Projektspende Uganda'
    },
    'news-stories': {
      title: 'Neuigkeiten, Feldberichte & Hoffnungsgeschichten | Albernath',
      description:
        'Lesen Sie geprüfte Einsatzberichte und würdevolle Hoffnungsgeschichten direkt von unseren Teams aus ganz Uganda.',
      keywords: 'Uganda Hilfswerk Berichte, Hoffnungsgeschichten, Feldeinsätze'
    },
    transparency: {
      title: 'Transparenz, Prüfberichte & Richtlinien | Albernath',
      description:
        'Prüfen Sie unsere offizielle NGO-Registrierung in Uganda, jährliche Finanzberichte, Mittelverwendung und Governance-Richtlinien.',
      keywords: 'NGO Transparenz Uganda, Jahresabschluss Spenden, Mittelverwendung'
    },
    safeguarding: {
      title: 'Kinderschutz- & Safeguarding-Richtlinie | Albernath',
      description:
        'Lesen Sie unsere Null-Toleranz-Charta und nutzen Sie den vertraulichen 24/7-Meldekanal unseres Kinderschutzteams in Kampala.',
      keywords: 'Kinderschutz Uganda, vertrauliche Meldung NGO, Safeguarding'
    },
    contact: {
      title: 'Kontakt Hauptbüro Kampala | Albernath Foundation',
      description:
        'Kontaktieren Sie die Albernath-Zentrale in Lubowa, Kampala per Telefon, WhatsApp, E-Mail oder Direktnachricht.',
      keywords: 'Kontakt Albernath Foundation, Büro Lubowa Kampala, WhatsApp'
    },
    'privacy-policy': {
      title: 'Datenschutzrichtlinie | Albernath Children’s Foundation',
      description:
        'Wie Albernath Spender-, Freiwilligen- und Begünstigtendaten gemäß ugandischem Datenschutzrecht schützt.',
      keywords: 'Datenschutz NGO Uganda, Spenderdaten Schutz'
    },
    'terms-of-use': {
      title: 'Nutzungsbedingungen | Albernath Children’s Foundation',
      description:
        'Offizielle Nutzungsbedingungen für die digitale Plattform der Albernath Children’s Foundation in Uganda.',
      keywords: 'Nutzungsbedingungen, rechtliche Hinweise Uganda NGO'
    },
    'donation-policy': {
      title: 'Spenden- & Erstattungsrichtlinie | Albernath Stiftung',
      description:
        'Zweckgebundene Mittelverwendung, sofortige Spendenquittungen und Klärung von Zahlungsfehlern.',
      keywords: 'Spendenrichtlinie, offizielle Spendenquittung Uganda'
    },
    'complaints-policy': {
      title: 'Beschwerde- & Hinweisgeberverfahren | Albernath',
      description:
        'Sicherer und vertraulicher Weg für Spender, Partner und Gemeinden zur Meldung von Missständen.',
      keywords: 'Beschwerdeverfahren NGO, Hinweisgebersystem Uganda'
    },
    admin: {
      title: 'Verwaltungs- & CMS-Portal | Albernath Stiftung',
      description: 'Internes Verwaltungsportal für Mitarbeitende von Albernath.',
      keywords: 'Admin Albernath'
    }
  }
};

export function getLocalizedRouteSeo(routeKey: RouteKey, locale: SupportedLocale): RouteSeoEntry {
  const localeTable = LOCALIZED_SEO_TABLE[locale] || LOCALIZED_SEO_TABLE.en;
  return localeTable[routeKey] || LOCALIZED_SEO_TABLE.en.home;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export interface HeadSeoMarkupOptions {
  baseUrl: string;
  locale: SupportedLocale;
  routeKey: RouteKey;
  articleSlug?: string;
  customTitle?: string;
  customDescription?: string;
  customImage?: string;
}

export function buildSeoHeadTags(options: HeadSeoMarkupOptions): string {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  const localeMeta = getLocaleMeta(options.locale);
  const seo = getLocalizedRouteSeo(options.routeKey, options.locale);

  const title = options.customTitle || seo.title;
  const description = options.customDescription || seo.description;
  const canonicalPath = buildLocalizedPath(options.routeKey, options.locale, options.articleSlug);
  const canonicalUrl = `${baseUrl}${canonicalPath === '/' ? '/' : canonicalPath}`;
  const defaultPath = buildLocalizedPath(options.routeKey, DEFAULT_LOCALE, options.articleSlug);
  const defaultUrl = `${baseUrl}${defaultPath === '/' ? '/' : defaultPath}`;
  const ogImage = options.customImage || `${baseUrl}/assets/aistudio/header_1_03cb16b9.png`;
  const logoUrl = `${baseUrl}/assets/aistudio/albernath_photo_4434a759.png`;

  const isIndexable = options.routeKey !== 'admin';

  const alternateLinks = isIndexable
    ? [
        ...SUPPORTED_LOCALES.map((loc) => {
          const path = buildLocalizedPath(options.routeKey, loc.code, options.articleSlug);
          const fullUrl = `${baseUrl}${path === '/' ? '/' : path}`;
          return `<link rel="alternate" hreflang="${loc.hreflang}" href="${escapeHtmlAttr(fullUrl)}" />`;
        }),
        `<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(defaultUrl)}" />`
      ].join('\n    ')
    : '';

  const ogLocaleAlternates = SUPPORTED_LOCALES.filter((l) => l.code !== options.locale)
    .map((l) => `<meta property="og:locale:alternate" content="${l.ogLocale}" />`)
    .join('\n    ');

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: "Albernath Children's Foundation",
    legalName: "Albernath Children's Foundation",
    inLanguage: options.locale,
    url: canonicalUrl,
    logo: logoUrl,
    foundingDate: '2019',
    founders: [
      { '@type': 'Person', name: 'Mr. Ssebandeke Nathan' },
      { '@type': 'Person', name: 'Mr. Mawejje Herbert' }
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Lubowa',
      addressLocality: 'Kampala',
      addressCountry: 'UG'
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+256771034023',
      contactType: 'Humanitarian Inquiries & Donations',
      areaServed: 'UG',
      availableLanguage: ['English', 'French', 'Swahili', 'Luganda', 'Arabic', 'Spanish', 'German']
    },
    description
  });

  return `
    <title>${escapeHtmlAttr(title)}</title>
    <meta name="description" content="${escapeHtmlAttr(description)}" />
    <meta name="keywords" content="${escapeHtmlAttr(seo.keywords)}" />
    <meta name="robots" content="${isIndexable ? 'index, follow' : 'noindex, nofollow'}" />
    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />
    ${alternateLinks}
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Albernath Children's Foundation" />
    <meta property="og:locale" content="${localeMeta.ogLocale}" />
    ${ogLocaleAlternates}
    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtmlAttr(title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(description)}" />
    <meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />
    <meta property="twitter:card" content="summary_large_image" />
    <meta property="twitter:url" content="${escapeHtmlAttr(canonicalUrl)}" />
    <meta property="twitter:title" content="${escapeHtmlAttr(title)}" />
    <meta property="twitter:description" content="${escapeHtmlAttr(description)}" />
    <meta property="twitter:image" content="${escapeHtmlAttr(ogImage)}" />
    <script type="application/ld+json">${jsonLd}</script>
  `.trim();
}

export function buildSitemapXml(baseUrlInput: string, articleSlugs: string[] = []): string {
  const baseUrl = normalizeBaseUrl(baseUrlInput);
  const lastMod = new Date().toISOString().split('T')[0];
  const urlsXml: string[] = [];

  const appendLocalizedUrlGroup = (
    routeKey: RouteKey,
    priority: string,
    changefreq: string,
    articleSlug?: string
  ) => {
    const defaultPath = buildLocalizedPath(routeKey, DEFAULT_LOCALE, articleSlug);
    const defaultHref = `${baseUrl}${defaultPath === '/' ? '/' : defaultPath}`;

    const xhtmlAlternates = [
      ...SUPPORTED_LOCALES.map((loc) => {
        const p = buildLocalizedPath(routeKey, loc.code, articleSlug);
        const href = `${baseUrl}${p === '/' ? '/' : p}`;
        return `    <xhtml:link rel="alternate" hreflang="${loc.hreflang}" href="${escapeHtmlAttr(href)}" />`;
      }),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(defaultHref)}" />`
    ].join('\n');

    for (const loc of SUPPORTED_LOCALES) {
      const p = buildLocalizedPath(routeKey, loc.code, articleSlug);
      const fullLoc = `${baseUrl}${p === '/' ? '/' : p}`;
      urlsXml.push(
        [
          '  <url>',
          `    <loc>${escapeHtmlAttr(fullLoc)}</loc>`,
          xhtmlAlternates,
          `    <lastmod>${lastMod}</lastmod>`,
          `    <changefreq>${changefreq}</changefreq>`,
          `    <priority>${priority}</priority>`,
          '  </url>'
        ].join('\n')
      );
    }
  };

  for (const routeKey of INDEXABLE_PUBLIC_ROUTES) {
    const isPrimary =
      routeKey === 'home' ||
      routeKey === 'programs' ||
      routeKey === 'projects' ||
      routeKey === 'news-stories';
    const isLegal =
      routeKey === 'privacy-policy' ||
      routeKey === 'terms-of-use' ||
      routeKey === 'donation-policy' ||
      routeKey === 'complaints-policy';

    const priority = routeKey === 'home' ? '1.0' : isPrimary ? '0.9' : isLegal ? '0.4' : '0.8';
    const changefreq = routeKey === 'home' || routeKey === 'news-stories' || routeKey === 'projects' ? 'weekly' : 'monthly';
    appendLocalizedUrlGroup(routeKey, priority, changefreq);
  }

  for (const slug of articleSlugs) {
    if (!slug) continue;
    appendLocalizedUrlGroup('news-stories', '0.7', 'monthly', slug);
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urlsXml,
    '</urlset>'
  ].join('\n');
}
