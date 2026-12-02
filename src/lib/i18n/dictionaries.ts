import type { Locale } from "@/lib/i18n/config";
import type {
  AssetStatus,
  ItCategory,
  MarelviLocation,
  TicketActivityType,
  TicketPriority,
  TicketStatus,
  UserRole,
} from "@/types/domain";

export interface Dictionary {
  brand: {
    company: string;
    portalTitle: string;
    tagline: string;
  };
  nav: {
    dashboard: string;
    troubleshooter: string;
    myTickets: string;
    newTicket: string;
    workbench: string;
    assets: string;
    logout: string;
    signedInAs: string;
  };
  common: {
    search: string;
    filter: string;
    all: string;
    reset: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    create: string;
    view: string;
    back: string;
    loading: string;
    copy: string;
    copied: string;
    noResults: string;
    required: string;
    optional: string;
    createdAt: string;
    updatedAt: string;
    actions: string;
    yes: string;
    no: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    email: string;
    password: string;
    signIn: string;
    signingIn: string;
    invalidCredentials: string;
    demoAccountsTitle: string;
    demoAccountsHint: string;
    useAccount: string;
  };
  dashboard: {
    welcome: string;
    subtitle: string;
    openTickets: string;
    slaAtRisk: string;
    resolvedTickets: string;
    totalAssets: string;
    quickFixCta: string;
    quickFixDesc: string;
    openTicketCta: string;
    openTicketDesc: string;
    recentTickets: string;
    viewAllTickets: string;
    popularPlaybooks: string;
    deflections: string;
  };
  troubleshooter: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    startPlaybook: string;
    stepsCount: string;
    deflectedCount: string;
    stepLabel: string;
    safetyCallout: string;
    commandLabel: string;
    issueResolvedBtn: string;
    escalateBtn: string;
    restartBtn: string;
    previousStepBtn: string;
    resolvedSuccessTitle: string;
    resolvedSuccessBody: string;
    backToCatalog: string;
    pathTaken: string;
    escalateBanner: string;
  };
  tickets: {
    title: string;
    myTicketsTitle: string;
    workbenchTitle: string;
    workbenchSubtitle: string;
    newTicketTitle: string;
    newTicketSubtitle: string;
    ticketNumber: string;
    subject: string;
    description: string;
    category: string;
    priority: string;
    status: string;
    location: string;
    asset: string;
    noAsset: string;
    requester: string;
    assignee: string;
    unassigned: string;
    sla: string;
    slaBreached: string;
    slaMet: string;
    slaRemaining: string;
    attachments: string;
    uploadHint: string;
    submitTicket: string;
    submitting: string;
    autoRoutingHint: string;
    commentsTitle: string;
    publicReply: string;
    internalNote: string;
    internalBadge: string;
    addCommentPlaceholder: string;
    postComment: string;
    activityTimeline: string;
    troubleshootingHistory: string;
    troubleshootingAttached: string;
    updateProperties: string;
    uploadMoreFiles: string;
  };
  assets: {
    title: string;
    subtitle: string;
    addAsset: string;
    editAsset: string;
    assetTag: string;
    name: string;
    category: string;
    serialNumber: string;
    ipAddress: string;
    macAddress: string;
    location: string;
    assignedUser: string;
    unassigned: string;
    warrantyExpiry: string;
    status: string;
    notes: string;
    linkedTickets: string;
    noLinkedTickets: string;
    readOnlyBanner: string;
    confirmDelete: string;
  };
  roles: Record<UserRole, string>;
  categories: Record<ItCategory, string>;
  priorities: Record<TicketPriority, string>;
  statuses: Record<TicketStatus, string>;
  locations: Record<MarelviLocation, string>;
  assetStatuses: Record<AssetStatus, string>;
  activityTypes: Record<TicketActivityType, string>;
}

export const dictionaries: Record<Locale, Dictionary> = {
  ro: {
    brand: {
      company: "Marelvi Impex SRL",
      portalTitle: "Portal Suport IT",
      tagline: "Asistență tehnică internă, diagnostic ghidat & inventar echipamente",
    },
    nav: {
      dashboard: "Panou General",
      troubleshooter: "Rezolvă Rapid",
      myTickets: "Tichete IT",
      newTicket: "Tichet Nou",
      workbench: "Banc Tehnician",
      assets: "Inventar IT",
      logout: "Deconectare",
      signedInAs: "Conectat ca",
    },
    common: {
      search: "Căutare...",
      filter: "Filtrează",
      all: "Toate",
      reset: "Resetează",
      save: "Salvează",
      cancel: "Anulează",
      delete: "Șterge",
      edit: "Editează",
      create: "Creează",
      view: "Deschide",
      back: "Înapoi",
      loading: "Se încarcă...",
      copy: "Copiază",
      copied: "Copiat!",
      noResults: "Nu s-au găsit rezultate.",
      required: "Obligatoriu",
      optional: "Opțional",
      createdAt: "Creat la",
      updatedAt: "Actualizat la",
      actions: "Acțiuni",
      yes: "Da",
      no: "Nu",
    },
    auth: {
      loginTitle: "Autentificare Portal IT",
      loginSubtitle: "Accesează platforma internă de suport tehnic Marelvi Impex SRL",
      email: "Adresă email",
      password: "Parolă",
      signIn: "Autentificare",
      signingIn: "Se autentifică...",
      invalidCredentials: "Email sau parolă incorectă.",
      demoAccountsTitle: "Conturi Demo (Completare Rapidă)",
      demoAccountsHint: "Apasă pe un rol pentru a completa automat credențialele:",
      useAccount: "Folosește",
    },
    dashboard: {
      welcome: "Bun venit",
      subtitle: "Rezumatul activității de suport IT și acces rapid la instrumente.",
      openTickets: "Tichete Deschise",
      slaAtRisk: "SLA Critic / Depășit",
      resolvedTickets: "Tichete Rezolvate",
      totalAssets: "Echipamente IT",
      quickFixCta: "Rezolvă Rapid (Diagnostic Ghidat)",
      quickFixDesc: "Urmează pașii interactivi pentru a rezolva problemele frecvente fără a aștepta un tehnician.",
      openTicketCta: "Deschide Tichet Nou",
      openTicketDesc: "Raportează un incident IT cu rutare automată către echipa potrivită.",
      recentTickets: "Tichete Recente",
      viewAllTickets: "Vezi toate tichetele",
      popularPlaybooks: "Ghiduri de Diagnostic Disponibile",
      deflections: "rezolvări autonome",
    },
    troubleshooter: {
      title: "Rezolvă Rapid — Diagnostic Ghidat",
      subtitle: "Selectează categoria problemei pentru a parcurge arborele interactiv de decizie.",
      searchPlaceholder: "Caută după categorie, Datecs, imprimantă, VPN, Wi-Fi...",
      startPlaybook: "Începe Diagnosticul",
      stepsCount: "pași interactivi",
      deflectedCount: "rezolvate autonom",
      stepLabel: "Pasul",
      safetyCallout: "Atenție / Notă de Siguranță",
      commandLabel: "Comandă recomandată",
      issueResolvedBtn: "Problema a fost rezolvată",
      escalateBtn: "Escalează în Tichet IT",
      restartBtn: "Reia de la început",
      previousStepBtn: "Pasul anterior",
      resolvedSuccessTitle: "Excelent! Incidentul a fost rezolvat autonom.",
      resolvedSuccessBody: "Rezolvarea a fost înregistrată în statisticile Marelvi IT pentru îmbunătățirea continuă a ghidurilor.",
      backToCatalog: "Înapoi la Ghiduri",
      pathTaken: "Istoric pași parcurși",
      escalateBanner: "Toți pașii parcurși vor fi atașați automat la tichetul IT pentru a evita repetarea verificărilor.",
    },
    tickets: {
      title: "Tichete IT",
      myTicketsTitle: "Tichetele Mele IT",
      workbenchTitle: "Banc Tehnician — Coada de Tichete",
      workbenchSubtitle: "Gestionează tichetele active, SLA-urile, notele interne și tranzacțiile de status.",
      newTicketTitle: "Deschide Tichet IT",
      newTicketSubtitle: "Completează detaliile incidentului. Tichetul va fi rutat automat și va primi termen SLA.",
      ticketNumber: "Nr. Tichet",
      subject: "Subiect",
      description: "Descriere detaliată",
      category: "Categorie",
      priority: "Prioritate",
      status: "Status",
      location: "Locație",
      asset: "Echipament asociat",
      noAsset: "Fără echipament specificat",
      requester: "Solicitant",
      assignee: "Tehnician alocat",
      unassigned: "Nealocat",
      sla: "SLA",
      slaBreached: "SLA Depășit",
      slaMet: "Închis / Rezolvat",
      slaRemaining: "rămas",
      attachments: "Fișiere atașate",
      uploadHint: "PNG, JPEG, WebP sau PDF · Maxim 5 MB per fișier",
      submitTicket: "Trimite Tichetul",
      submitting: "Se trimite...",
      autoRoutingHint: "Rutare automată: Datecs/Imprimante/Laptopuri/PC -> Field Support · Firewall/Servere/Storage/Rețea/CCTV -> Infrastructură",
      commentsTitle: "Conversație & Note",
      publicReply: "Răspuns public",
      internalNote: "Notă internă (doar IT)",
      internalBadge: "INTERN IT",
      addCommentPlaceholder: "Scrie un răspuns sau o actualizare tehnică...",
      postComment: "Trimite",
      activityTimeline: "Cronologie Activitate (Audit Trail)",
      troubleshootingHistory: "Istoric Diagnostic Ghidat (Rezolvă Rapid)",
      troubleshootingAttached: "Istoricul pașilor de diagnostic va fi atașat automat la acest tichet.",
      updateProperties: "Actualizează tichetul",
      uploadMoreFiles: "Încarcă atașament nou",
    },
    assets: {
      title: "Inventar Echipamente IT",
      subtitle: "Registrul centralizat al echipamentelor Marelvi Impex SRL și istoricul de service.",
      addAsset: "Adaugă Echipament",
      editAsset: "Editează Echipament",
      assetTag: "Cod Inventar",
      name: "Denumire",
      category: "Categorie",
      serialNumber: "Serie (S/N)",
      ipAddress: "Adresă IP",
      macAddress: "Adresă MAC",
      location: "Locație",
      assignedUser: "Utilizator alocat",
      unassigned: "Nealocat / Comun",
      warrantyExpiry: "Expirare Garanție",
      status: "Stare",
      notes: "Observații",
      linkedTickets: "Istoric Tichete Asociate",
      noLinkedTickets: "Nu există tichete asociate acestui echipament.",
      readOnlyBanner: "Mod vizualizare (Read-Only). Doar tehnicienii și administratorii IT pot modifica inventarul.",
      confirmDelete: "Sigur dorești să ștergi acest echipament din registru?",
    },
    roles: {
      EMPLOYEE: "Angajat",
      TECHNICIAN: "Tehnician IT",
      ADMIN: "Administrator IT",
    },
    categories: {
      LAPTOPS: "Laptopuri",
      PCS: "PC-uri (Desktop)",
      OFFICE_PRINTERS: "Imprimante Birou & Depozit",
      DATECS_PRINTERS: "Imprimante Fiscale Datecs",
      NETWORKS: "Rețele (LAN / Wi-Fi)",
      ROUTERS: "Routere",
      FIREWALLS: "Firewall-uri",
      SERVERS: "Servere",
      DATA_STORAGE: "Stocare Date (NAS / SAN)",
      VIDEO_CAMERAS: "Camere Video (CCTV / NVR)",
    },
    priorities: {
      LOW: "Scăzută",
      MEDIUM: "Medie",
      HIGH: "Ridicată",
      CRITICAL: "Critică",
    },
    statuses: {
      NEW: "Nou",
      IN_PROGRESS: "În lucru",
      WAITING_ON_USER: "Așteaptă utilizator",
      RESOLVED: "Rezolvat",
      CLOSED: "Închis",
    },
    locations: {
      HQ_RADAUTI: "Sediu Central Rădăuți",
      WAREHOUSE: "Depozit Logistic",
      SERVICE_CENTER: "Centru Service",
      REMOTE: "Remote / Teren",
    },
    assetStatuses: {
      ACTIVE: "Activ",
      IN_REPAIR: "În reparație",
      SPARE: "Rezervă",
      RETIRED: "Casat",
    },
    activityTypes: {
      CREATED: "Tichet creat",
      STATUS_CHANGED: "Status modificat",
      ASSIGNED: "Tehnician alocat",
      PRIORITY_CHANGED: "Prioritate modificată",
      COMMENT_ADDED: "Comentariu adăugat",
      ESCALATED: "Escaladat din Diagnostic Ghidat",
    },
  },
  en: {
    brand: {
      company: "Marelvi Impex SRL",
      portalTitle: "IT Support Portal",
      tagline: "Internal IT Helpdesk, Guided Diagnostics & Asset Registry",
    },
    nav: {
      dashboard: "Dashboard",
      troubleshooter: "Quick Fix",
      myTickets: "IT Tickets",
      newTicket: "New Ticket",
      workbench: "Tech Workbench",
      assets: "IT Assets",
      logout: "Sign Out",
      signedInAs: "Signed in as",
    },
    common: {
      search: "Search...",
      filter: "Filter",
      all: "All",
      reset: "Reset",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      create: "Create",
      view: "Open",
      back: "Back",
      loading: "Loading...",
      copy: "Copy",
      copied: "Copied!",
      noResults: "No results found.",
      required: "Required",
      optional: "Optional",
      createdAt: "Created",
      updatedAt: "Updated",
      actions: "Actions",
      yes: "Yes",
      no: "No",
    },
    auth: {
      loginTitle: "IT Portal Sign In",
      loginSubtitle: "Access the Marelvi Impex SRL internal IT support platform",
      email: "Email address",
      password: "Password",
      signIn: "Sign In",
      signingIn: "Signing in...",
      invalidCredentials: "Invalid email or password.",
      demoAccountsTitle: "Demo Accounts (Quick Fill)",
      demoAccountsHint: "Click any role to auto-fill credentials:",
      useAccount: "Use",
    },
    dashboard: {
      welcome: "Welcome",
      subtitle: "Overview of IT support operations and quick access to tools.",
      openTickets: "Open Tickets",
      slaAtRisk: "SLA Critical / Breached",
      resolvedTickets: "Resolved Tickets",
      totalAssets: "IT Assets",
      quickFixCta: "Quick Fix (Guided Troubleshooter)",
      quickFixDesc: "Follow interactive step-by-step trees to resolve common issues immediately.",
      openTicketCta: "Submit New Ticket",
      openTicketDesc: "Report an IT incident with automatic routing to the right team.",
      recentTickets: "Recent Tickets",
      viewAllTickets: "View all tickets",
      popularPlaybooks: "Available Diagnostic Playbooks",
      deflections: "self-service resolutions",
    },
    troubleshooter: {
      title: "Quick Fix — Guided Troubleshooter",
      subtitle: "Choose a hardware or infrastructure category to launch the interactive decision tree.",
      searchPlaceholder: "Search by category, Datecs, printer, VPN, Wi-Fi...",
      startPlaybook: "Start Diagnostics",
      stepsCount: "interactive steps",
      deflectedCount: "resolved autonomously",
      stepLabel: "Step",
      safetyCallout: "Safety / Important Notice",
      commandLabel: "Recommended command",
      issueResolvedBtn: "Issue Resolved",
      escalateBtn: "Escalate to IT Ticket",
      restartBtn: "Restart Playbook",
      previousStepBtn: "Previous Step",
      resolvedSuccessTitle: "Great! The issue was resolved autonomously.",
      resolvedSuccessBody: "This deflection has been logged for Marelvi IT analytics and continuous improvement.",
      backToCatalog: "Back to Playbooks",
      pathTaken: "Diagnostic steps taken",
      escalateBanner: "All attempted steps will be automatically attached to your IT ticket so technicians don't repeat checks.",
    },
    tickets: {
      title: "IT Tickets",
      myTicketsTitle: "My IT Tickets",
      workbenchTitle: "Technician Workbench — Ticket Queue",
      workbenchSubtitle: "Manage active tickets, SLA timers, internal tech notes, and status transitions.",
      newTicketTitle: "Create IT Ticket",
      newTicketSubtitle: "Provide incident details. Your ticket will be auto-routed with an SLA target.",
      ticketNumber: "Ticket #",
      subject: "Subject",
      description: "Detailed Description",
      category: "Category",
      priority: "Priority",
      status: "Status",
      location: "Location",
      asset: "Linked Asset",
      noAsset: "No specific asset",
      requester: "Requester",
      assignee: "Assigned Technician",
      unassigned: "Unassigned",
      sla: "SLA",
      slaBreached: "SLA Breached",
      slaMet: "Resolved / Closed",
      slaRemaining: "left",
      attachments: "Attachments",
      uploadHint: "PNG, JPEG, WebP, or PDF · Max 5 MB per file",
      submitTicket: "Submit Ticket",
      submitting: "Submitting...",
      autoRoutingHint: "Auto-routing: Datecs/Printers/Laptops/PCs -> Field Support · Firewalls/Servers/Storage/Network/CCTV -> Infrastructure",
      commentsTitle: "Conversation & Notes",
      publicReply: "Public reply",
      internalNote: "Internal note (IT only)",
      internalBadge: "INTERNAL IT",
      addCommentPlaceholder: "Write a reply or technical update...",
      postComment: "Post",
      activityTimeline: "Activity Timeline (Audit Trail)",
      troubleshootingHistory: "Guided Troubleshooter History",
      troubleshootingAttached: "Your guided troubleshooting log will be automatically attached to this ticket.",
      updateProperties: "Update ticket",
      uploadMoreFiles: "Upload attachment",
    },
    assets: {
      title: "IT Asset & Device Registry",
      subtitle: "Centralized inventory of Marelvi Impex SRL IT equipment and linked service history.",
      addAsset: "Add Asset",
      editAsset: "Edit Asset",
      assetTag: "Asset Tag",
      name: "Device Name",
      category: "Category",
      serialNumber: "Serial Number",
      ipAddress: "IP Address",
      macAddress: "MAC Address",
      location: "Location",
      assignedUser: "Assigned User",
      unassigned: "Unassigned / Shared",
      warrantyExpiry: "Warranty Expiry",
      status: "Status",
      notes: "Notes",
      linkedTickets: "Linked Ticket History",
      noLinkedTickets: "No tickets linked to this asset yet.",
      readOnlyBanner: "Read-only lookup mode. Only IT Technicians and Admins can modify assets.",
      confirmDelete: "Are you sure you want to delete this asset from the registry?",
    },
    roles: {
      EMPLOYEE: "Employee",
      TECHNICIAN: "IT Technician",
      ADMIN: "IT Admin",
    },
    categories: {
      LAPTOPS: "Laptops",
      PCS: "PCs (Desktops)",
      OFFICE_PRINTERS: "Office & Warehouse Printers",
      DATECS_PRINTERS: "Datecs Fiscal & Thermal Printers",
      NETWORKS: "Networks (LAN / Wi-Fi)",
      ROUTERS: "Routers",
      FIREWALLS: "Firewalls",
      SERVERS: "Servers",
      DATA_STORAGE: "Data Storage (NAS / SAN)",
      VIDEO_CAMERAS: "Video Cameras (CCTV / NVR)",
    },
    priorities: {
      LOW: "Low",
      MEDIUM: "Medium",
      HIGH: "High",
      CRITICAL: "Critical",
    },
    statuses: {
      NEW: "New",
      IN_PROGRESS: "In Progress",
      WAITING_ON_USER: "Waiting on User",
      RESOLVED: "Resolved",
      CLOSED: "Closed",
    },
    locations: {
      HQ_RADAUTI: "HQ Rădăuți",
      WAREHOUSE: "Warehouse",
      SERVICE_CENTER: "Service Center",
      REMOTE: "Remote / Field",
    },
    assetStatuses: {
      ACTIVE: "Active",
      IN_REPAIR: "In Repair",
      SPARE: "Spare",
      RETIRED: "Retired",
    },
    activityTypes: {
      CREATED: "Ticket created",
      STATUS_CHANGED: "Status changed",
      ASSIGNED: "Technician assigned",
      PRIORITY_CHANGED: "Priority changed",
      COMMENT_ADDED: "Comment added",
      ESCALATED: "Escalated from Quick Fix",
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.ro;
}
