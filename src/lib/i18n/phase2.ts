import type { Locale } from "@/lib/i18n/config";

export interface Phase2Dictionary {
  nav: {
    kb: string;
    analytics: string;
  };
  kb: {
    title: string;
    subtitle: string;
    tabArticles: string;
    tabCheatSheet: string;
    searchPlaceholder: string;
    newArticle: string;
    editArticle: string;
    convertFromTicket: string;
    convertBanner: string;
    draftBadge: string;
    publishedBadge: string;
    publishBtn: string;
    unpublishBtn: string;
    views: string;
    tagsLabel: string;
    tagsPlaceholder: string;
    allTags: string;
    cheatSheetTitle: string;
    cheatSheetSubtitle: string;
    titleRo: string;
    titleEn: string;
    summaryRo: string;
    summaryEn: string;
    contentRo: string;
    contentEn: string;
    markdownHint: string;
    confirmDelete: string;
    backToKb: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    range7d: string;
    range30d: string;
    range90d: string;
    rangeAll: string;
    locationFilter: string;
    kpiOpenTickets: string;
    kpiCriticalHigh: string;
    kpiSlaCompliance: string;
    kpiResolvedBase: string;
    kpiDeflectionRate: string;
    kpiDeflectionsCount: string;
    kpiMttr: string;
    kpiMttrUnit: string;
    chartByCategory: string;
    chartTrendTitle: string;
    chartTicketsSeries: string;
    chartDeflectionsSeries: string;
    topAssetsTitle: string;
    incidents: string;
    noAssetIncidents: string;
  };
  triage: {
    fabLabel: string;
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    thinking: string;
    offlineBadge: string;
    geminiBadge: string;
    confidence: string;
    recommendedPlaybook: string;
    startGuidedFix: string;
    relatedArticles: string;
    createPrefilledTicket: string;
    examplesTitle: string;
    examples: string[];
    greeting: string;
  };
}

export const phase2Dictionaries: Record<Locale, Phase2Dictionary> = {
  ro: {
    nav: {
      kb: "Bază de Cunoștințe",
      analytics: "Analitică IT",
    },
    kb: {
      title: "Bază de Cunoștințe & Comenzi Rapide",
      subtitle:
        "Articole tehnice bilingve, proceduri standard Marelvi IT și comenzi diagnostic gata de copiat.",
      tabArticles: "Articole KB",
      tabCheatSheet: "Comenzi Rapide (Cheat Sheet)",
      searchPlaceholder: "Caută articole, Datecs, spooler, FortiGate, RAID, tag-uri...",
      newArticle: "Articol Nou",
      editArticle: "Editează Articol",
      convertFromTicket: "Convertește în Articol KB",
      convertBanner:
        "Articol pre-completat automat din rezolvarea tichetului selectat. Revizuiește textul RO/EN înainte de publicare.",
      draftBadge: "CIORNĂ",
      publishedBadge: "PUBLICAT",
      publishBtn: "Publică",
      unpublishBtn: "Trece în Ciornă",
      views: "vizualizări",
      tagsLabel: "Tag-uri (separate prin virgulă)",
      tagsPlaceholder: "datecs, dude, com-port, fiscal",
      allTags: "Toate tag-urile",
      cheatSheetTitle: "Comenzi Rapide de Diagnostic (Cheat Sheet)",
      cheatSheetSubtitle:
        "Comenzi verificate pentru Windows CMD, PowerShell, Linux NAS și RouterOS — copiere cu un singur click.",
      titleRo: "Titlu (Română)",
      titleEn: "Titlu (Engleză)",
      summaryRo: "Rezumat (Română)",
      summaryEn: "Rezumat (Engleză)",
      contentRo: "Conținut Markdown (Română)",
      contentEn: "Conținut Markdown (Engleză)",
      markdownHint:
        "Suportă titluri (##), liste, text bold, callout (> Notă) și blocuri de cod (```PowerShell ... ```).",
      confirmDelete: "Sigur dorești să ștergi definitiv acest articol din Baza de Cunoștințe?",
      backToKb: "Înapoi la Baza de Cunoștințe",
    },
    analytics: {
      title: "Tablou Executiv & Operațiuni IT",
      subtitle:
        "Indicatori SLA, rată de rezolvare autonomă (deflecție), MTTR și incidente recurente Marelvi Impex SRL.",
      range7d: "Ultimele 7 zile",
      range30d: "Ultimele 30 zile",
      range90d: "Ultimele 90 zile",
      rangeAll: "Tot istoricul",
      locationFilter: "Locație",
      kpiOpenTickets: "Tichete Deschise",
      kpiCriticalHigh: "Critice / Ridicate",
      kpiSlaCompliance: "Conformitate SLA",
      kpiResolvedBase: "tichete rezolvate",
      kpiDeflectionRate: "Rată Deflecție Self-Service",
      kpiDeflectionsCount: "rezolvări autonome",
      kpiMttr: "Timp Mediu Rezolvare (MTTR)",
      kpiMttrUnit: "ore",
      chartByCategory: "Tichete pe Categorie (10 Categorii IT)",
      chartTrendTitle: "Volum Tichete vs. Deflecții Self-Service",
      chartTicketsSeries: "Tichete create",
      chartDeflectionsSeries: "Deflecții (Rezolvă Rapid)",
      topAssetsTitle: "Echipamente cu Cele Mai Multe Incidente",
      incidents: "incidente",
      noAssetIncidents: "Nu există incidente asociate echipamentelor în perioada selectată.",
    },
    triage: {
      fabLabel: "Smart Triage",
      title: "Asistent Smart Triage IT",
      subtitle: "Descrie problema în română sau engleză pentru diagnostic instant.",
      placeholder: "Ex: casa de marcat Datecs nu printează bonul, eroare COM...",
      send: "Analizează",
      thinking: "Se analizează...",
      offlineBadge: "Motor Offline",
      geminiBadge: "Gemini AI",
      confidence: "Încredere",
      recommendedPlaybook: "Ghid Recomandat",
      startGuidedFix: "Începe Rezolvă Rapid",
      relatedArticles: "Articole KB Relevante",
      createPrefilledTicket: "Creează Tichet Pre-completat",
      examplesTitle: "Încearcă un exemplu:",
      examples: [
        "Casa de marcat Datecs nu printeaza bonul, eroare COM",
        "Camera din depozit nu are semnal pe NVR",
        "Nu pot accesa e-Factura ANAF si VPN-ul pica",
      ],
      greeting:
        "Salut! Scrie pe scurt ce problemă IT întâmpini și îți voi recomanda cel mai rapid ghid de rezolvare sau îți pregătesc un tichet pre-completat.",
    },
  },
  en: {
    nav: {
      kb: "Knowledge Base",
      analytics: "IT Analytics",
    },
    kb: {
      title: "Knowledge Base & Quick Command Cheat Sheet",
      subtitle:
        "Bilingual technical articles, Marelvi IT runbooks, and one-click copyable diagnostic commands.",
      tabArticles: "KB Articles",
      tabCheatSheet: "Quick Command Cheat Sheet",
      searchPlaceholder: "Search articles, Datecs, spooler, FortiGate, RAID, tags...",
      newArticle: "New Article",
      editArticle: "Edit Article",
      convertFromTicket: "Convert Resolution to KB Article",
      convertBanner:
        "Pre-populated automatically from the resolved ticket. Review both RO/EN fields before publishing.",
      draftBadge: "DRAFT",
      publishedBadge: "PUBLISHED",
      publishBtn: "Publish",
      unpublishBtn: "Unpublish",
      views: "views",
      tagsLabel: "Tags (comma-separated)",
      tagsPlaceholder: "datecs, dude, com-port, fiscal",
      allTags: "All tags",
      cheatSheetTitle: "Quick Command Cheat Sheet",
      cheatSheetSubtitle:
        "Verified commands for Windows CMD, PowerShell, Linux NAS, and RouterOS — copy in one click.",
      titleRo: "Title (Romanian)",
      titleEn: "Title (English)",
      summaryRo: "Summary (Romanian)",
      summaryEn: "Summary (English)",
      contentRo: "Markdown Content (Romanian)",
      contentEn: "Markdown Content (English)",
      markdownHint:
        "Supports headings (##), lists, bold text, callouts (> Note), and fenced code blocks (```PowerShell ... ```).",
      confirmDelete: "Are you sure you want to permanently delete this KB article?",
      backToKb: "Back to Knowledge Base",
    },
    analytics: {
      title: "Executive & IT Operations Dashboard",
      subtitle:
        "Real-time SLA compliance, self-service deflection rate, MTTR, and recurring incidents for Marelvi Impex SRL.",
      range7d: "Last 7 days",
      range30d: "Last 30 days",
      range90d: "Last 90 days",
      rangeAll: "All time",
      locationFilter: "Location",
      kpiOpenTickets: "Open Tickets",
      kpiCriticalHigh: "Critical / High",
      kpiSlaCompliance: "SLA Compliance",
      kpiResolvedBase: "resolved tickets",
      kpiDeflectionRate: "Self-Service Deflection Rate",
      kpiDeflectionsCount: "autonomous fixes",
      kpiMttr: "Mean Time to Resolution (MTTR)",
      kpiMttrUnit: "hrs",
      chartByCategory: "Tickets by Category (All 10 IT Categories)",
      chartTrendTitle: "Ticket Volume vs. Self-Service Deflections",
      chartTicketsSeries: "Tickets created",
      chartDeflectionsSeries: "Deflections (Quick Fix)",
      topAssetsTitle: "Top Recurring Issues / Assets",
      incidents: "incidents",
      noAssetIncidents: "No asset-linked incidents found for the selected filters.",
    },
    triage: {
      fabLabel: "Smart Triage",
      title: "Smart Triage Assistant",
      subtitle: "Describe any IT problem in Romanian or English for instant triage.",
      placeholder: "e.g., Datecs fiscal printer COM error, warehouse camera offline...",
      send: "Analyze",
      thinking: "Analyzing...",
      offlineBadge: "Offline Engine",
      geminiBadge: "Gemini AI",
      confidence: "Confidence",
      recommendedPlaybook: "Recommended Playbook",
      startGuidedFix: "Start Guided Fix",
      relatedArticles: "Related KB Articles",
      createPrefilledTicket: "Create Pre-filled Ticket",
      examplesTitle: "Try an example:",
      examples: [
        "Datecs fiscal printer COM port error in DUDE",
        "Warehouse CCTV camera has no video signal",
        "FortiClient VPN drops and ANAF e-Factura blocked",
      ],
      greeting:
        "Hi! Describe your IT issue in plain language and I'll match the best guided playbook, relevant KB articles, or prepare a pre-filled ticket.",
    },
  },
};

export function getPhase2Dict(locale: Locale): Phase2Dictionary {
  return phase2Dictionaries[locale] ?? phase2Dictionaries.ro;
}
