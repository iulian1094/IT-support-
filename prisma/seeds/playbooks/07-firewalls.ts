import type { PlaybookSeedInput } from "./01-laptops";

export const firewallsPlaybook: PlaybookSeedInput = {
  category: "FIREWALLS",
  slug: "firewalls-erp-anaf-vpn",
  titleRo: "Firewall-uri — Endpoint ERP/ANAF Blocat & Cădere Tunel VPN (FortiGate)",
  titleEn: "Firewalls — Blocked ERP/ANAF Endpoint & VPN Tunnel Drop (FortiGate)",
  summaryRo:
    "Diagnostic pentru blocări de trafic către e-Factura / ANAF / serverul ERP și deconectări ale tunelului SSL-VPN (FortiClient) sau IPsec Site-to-Site.",
  summaryEn:
    "Troubleshoot blocked outbound access to ANAF / e-Factura / ERP endpoints and diagnose dropped FortiClient SSL-VPN or Site-to-Site IPsec tunnels.",
  deflectionCount: 14,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Identifică scenariul: Tunel VPN căzut sau Endpoint ERP/ANAF blocat",
        en: "Identify scenario: VPN tunnel drop vs. blocked ERP/ANAF endpoint",
      },
      instruction: {
        ro: "Determină dacă ești conectat din exterior prin FortiClient VPN (Remote / Teren) sau ești în birou (HQ Rădăuți / Depozit) și nu poți accesa un endpoint specific (ANAF e-Factura, ERP API, portal bancar).",
        en: "Determine whether you are connecting remotely via FortiClient VPN or working on-site (HQ Rădăuți / Warehouse) and blocked from reaching a specific endpoint (ANAF e-Factura, ERP API, banking portal).",
      },
      question: {
        ro: "Problema este legată de conexiunea VPN (FortiClient / tunel site-to-site)?",
        en: "Is the issue related to a VPN connection (FortiClient / site-to-site tunnel)?",
      },
      yesLabel: { ro: "Da, problemă VPN", en: "Yes, VPN tunnel issue" },
      noLabel: { ro: "Nu, endpoint ERP / ANAF blocat", en: "No, ERP / ANAF endpoint blocked" },
      yesNextStepId: "step-2-vpn",
      noNextStepId: "step-2-endpoint",
    },
    {
      id: "step-2-vpn",
      title: {
        ro: "Verifică starea FortiClient VPN, token MFA și conectivitatea către gateway-ul VPN",
        en: "Check FortiClient VPN status, MFA token & VPN gateway reachability",
      },
      instruction: {
        ro: "1. Verifică în FortiClient dacă eroarea apare la 40% (certificat/port blocat) sau la 98% (adaptor virtual/credențiale).\n2. Rulează comanda PowerShell de mai jos pentru a testa portul SSL-VPN (`10443`) al firewall-ului FortiGate Marelvi.",
        en: "1. Check if FortiClient stalls at 40% (certificate/port blocked) or 98% (virtual adapter/credentials).\n2. Run the PowerShell command below to test reachability to the Marelvi FortiGate SSL-VPN port (`10443`).",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Testează conectivitatea TCP către gateway-ul VPN FortiGate",
          en: "Test TCP connectivity to the FortiGate SSL-VPN gateway",
        },
        code: `Test-NetConnection -ComputerName vpn.marelvi.ro -Port 10443\nGet-NetAdapter | Where-Object { $_.InterfaceDescription -match "Fortinet" } | Format-Table Name, Status, LinkSpeed`,
      },
      question: {
        ro: "Portul VPN 10443 răspunde cu `TcpTestSucceeded : True`, iar reconectarea FortiClient a reușit?",
        en: "Did port 10443 return `TcpTestSucceeded : True` and did FortiClient reconnect?",
      },
      yesLabel: { ro: "Da, VPN conectat", en: "Yes, VPN connected" },
      noLabel: { ro: "Nu, tunelul pică / blocat", en: "No, tunnel fails / blocked" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-3-vpn-reset",
    },
    {
      id: "step-3-vpn-reset",
      title: {
        ro: "Repornește serviciul FortiClient și verifică sincronizarea ceasului (pentru MFA/TLS)",
        en: "Restart FortiClient service & verify system clock sync (TLS/MFA)",
      },
      instruction: {
        ro: "O diferență de peste 60 secunde la ceasul sistemului blochează validarea token-ului MFA și handshake-ul TLS. Sincronizează ora și verifică serviciul FortiClient.",
        en: "A system clock drift over 60 seconds breaks MFA codes and TLS handshakes. Resync Windows time and inspect the FortiClient service.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Sincronizează ora Windows și verifică serviciul FortiClient",
          en: "Resync Windows time and inspect FortiClient service",
        },
        code: `w32tm /resync /force\nGet-Service -Name "*FA_Scheduler*","*Forti*" -ErrorAction SilentlyContinue | Format-Table Name, Status`,
      },
      question: {
        ro: "Tunelul VPN s-a stabilizat după sincronizarea orei?",
        en: "Did the VPN tunnel stabilize after syncing system time?",
      },
      yesLabel: { ro: "Da, funcționează", en: "Yes, working" },
      noLabel: { ro: "Nu, necesită verificare FortiGate", en: "No, needs FortiGate check" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-endpoint",
      title: {
        ro: "Testează conectivitatea HTTPS către ANAF (e-Factura) și serverul ERP intern",
        en: "Test HTTPS connectivity to ANAF (e-Factura) & internal ERP API",
      },
      instruction: {
        ro: "Rulează testul PowerShell de mai jos pentru a deosebi o blocare de politică Firewall / WebFilter (TLS reset / FortiGuard block page) de o indisponibilitate a serverelor ANAF.",
        en: "Run the PowerShell check below to distinguish a Firewall/WebFilter policy block (TLS reset / FortiGuard block) from an upstream ANAF service outage.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică portul 443 către ANAF API și ERP Marelvi",
          en: "Test TCP 443 to ANAF API and internal Marelvi ERP",
        },
        code: `Test-NetConnection -ComputerName api.anaf.ro -Port 443\nTest-NetConnection -ComputerName erp.marelvi.local -Port 443`,
      },
      safetyNote: {
        ro: "Nu dezactiva firewall-ul Windows Defender și nu utiliza VPN-uri personale neautorizate pe echipamentele Marelvi Impex SRL.",
        en: "Never disable Windows Defender Firewall or install unauthorized personal VPN apps on Marelvi Impex SRL devices.",
      },
      question: {
        ro: "Ambele teste TCP 443 au reușit și aplicația comunică acum?",
        en: "Did both TCP 443 tests succeed and is the application communicating now?",
      },
      yesLabel: { ro: "Da, acces permis", en: "Yes, access works" },
      noLabel: { ro: "Nu, blocat de firewall / politică", en: "No, blocked by firewall policy" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: { ro: "Acces VPN / Endpoint restabilit", en: "VPN / Endpoint Access Restored" },
      instruction: {
        ro: "Conexiunea VPN sau accesul către ERP/ANAF funcționează normal. Apasă „Problema a fost rezolvată”.",
        en: "VPN or ERP/ANAF connectivity is working normally. Click 'Issue Resolved' below.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare către Infrastructură (Securitate / FortiGate)", en: "Escalate to Infrastructure (Security / FortiGate)" },
      instruction: {
        ro: "Administratorul de Infrastructură trebuie să verifice log-urile FortiGate (`Forward Traffic` / `VPN Events`), regula de whitelist pentru ANAF/ERP sau starea tunelului IPsec. Escalează cu rezultatele comenzilor atașate.",
        en: "Infrastructure must inspect FortiGate logs (`Forward Traffic` / `VPN Events`), ANAF/ERP whitelist policies, or IPsec tunnel health. Escalate with your test output attached.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
