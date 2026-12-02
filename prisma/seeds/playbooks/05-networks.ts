import type { PlaybookSeedInput } from "./01-laptops";

export const networksPlaybook: PlaybookSeedInput = {
  category: "NETWORKS",
  slug: "networks-dns-dhcp-drives",
  titleRo: "Rețele (LAN / Wi-Fi) — Eroare DNS/DHCP & Unități de Rețea (Mapped Drives) Inaccesibile",
  titleEn: "Networks (LAN / Wi-Fi) — DNS/DHCP Failure & Unreachable Mapped Drives",
  summaryRo:
    "Diagnostic pentru stații care primesc adresă APIPA (169.254.x.x), nu rezolvă nume interne (DNS) sau nu pot accesa folderele partajate (ex: \\\\nas-marelvi\\Contabilitate).",
  summaryEn:
    "Diagnostics for workstations receiving APIPA (169.254.x.x) addresses, failing internal DNS resolution, or unable to reach mapped network drives (e.g., \\\\nas-marelvi\\Shared).",
  deflectionCount: 22,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Verifică adresa IP primită prin DHCP și conexiunea fizică",
        en: "Check DHCP IP assignment & physical link status",
      },
      instruction: {
        ro: "Rulează comanda `ipconfig /all` pentru a verifica dacă stația are un IP valid în rețeaua Marelvi (ex: `10.10.x.x` sau `192.168.x.x`) și NU o adresă APIPA (`169.254.x.x`). Verifică și dacă LED-ul portului RJ45 de pe PC este aprins.",
        en: "Run `ipconfig /all` to verify the workstation has a valid Marelvi subnet IP (e.g., `10.10.x.x` or `192.168.x.x`) and NOT an APIPA address (`169.254.x.x`). Confirm the RJ45 port link LED is lit.",
      },
      command: {
        shell: "CMD",
        label: {
          ro: "Afișează configurația IP, Gateway și servere DNS",
          en: "Display IP, Default Gateway, and DNS server configuration",
        },
        code: `ipconfig /all | findstr /R /C:"IPv4" /C:"Default Gateway" /C:"DNS Servers" /C:"DHCP Enabled"`,
      },
      question: {
        ro: "Stația are o adresă IP validă (nu 169.254.x.x) și Default Gateway completat?",
        en: "Does the PC have a valid IP (not 169.254.x.x) and a populated Default Gateway?",
      },
      yesLabel: { ro: "Da, IP valid", en: "Yes, valid IP" },
      noLabel: { ro: "Nu, IP 169.254 sau lipsă", en: "No, 169.254 or missing" },
      yesNextStepId: "step-2-dns",
      noNextStepId: "step-2-dhcp-renew",
    },
    {
      id: "step-2-dhcp-renew",
      title: {
        ro: "Reînnoiește lease-ul DHCP și verifică cablul patch RJ45",
        en: "Renew DHCP lease & check RJ45 patch cable",
      },
      instruction: {
        ro: "Deconectează și reconectează ferm cablul de rețea la PC și la priza de perete, apoi forțează solicitarea unei adrese IP noi de la serverul DHCP.",
        en: "Unplug and firmly re-seat the Ethernet patch cable at both the PC and wall jack, then force a fresh DHCP lease.",
      },
      command: {
        shell: "CMD",
        label: {
          ro: "Eliberare și reînnoire IP prin DHCP",
          en: "Release and renew DHCP IP address",
        },
        code: `ipconfig /release\nipconfig /renew`,
      },
      question: {
        ro: "Stația a primit o adresă IP validă acum?",
        en: "Did the workstation obtain a valid IP address now?",
      },
      yesLabel: { ro: "Da, are IP valid", en: "Yes, valid IP obtained" },
      noLabel: { ro: "Nu, DHCP nu răspunde", en: "No, DHCP unreachable" },
      yesNextStepId: "step-2-dns",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-dns",
      title: {
        ro: "Testează rezoluția DNS internă și externă",
        en: "Test internal & external DNS resolution",
      },
      instruction: {
        ro: "Curăță cache-ul DNS local și testează rezoluția numelui serverului intern (`nas-marelvi.marelvi.local`) și a unui domeniu extern.",
        en: "Flush the local DNS cache and test resolving both the internal NAS hostname (`nas-marelvi.marelvi.local`) and an external domain.",
      },
      command: {
        shell: "CMD",
        label: {
          ro: "Curățare cache DNS și verificare nslookup",
          en: "Flush DNS cache and test nslookup",
        },
        code: `ipconfig /flushdns\nnslookup nas-marelvi.marelvi.local\nnslookup anaf.ro`,
      },
      question: {
        ro: "DNS-ul rezolvă corect adresele, dar unitățile de rețea (Z:, S:) apar cu X roșu?",
        en: "Does DNS resolve properly while mapped network drives (Z:, S:) still show a red X?",
      },
      yesLabel: { ro: "Da, problema e pe Mapped Drives", en: "Yes, Mapped Drives issue" },
      noLabel: { ro: "Nu, totul funcționează / DNS picat", en: "No, resolved or DNS down" },
      yesNextStepId: "step-3-mapped-drives",
      noNextStepId: "step-3-check-resolved",
    },
    {
      id: "step-3-check-resolved",
      title: {
        ro: "Confirmă dacă problema a fost rezolvată prin flush DNS",
        en: "Confirm if flushing DNS resolved the connectivity issue",
      },
      instruction: {
        ro: "Încearcă să reîncarci pagina web sau aplicația ERP după curățarea cache-ului DNS.",
        en: "Try reloading the web page or ERP application after the DNS cache flush.",
      },
      question: {
        ro: "Aplicațiile și internetul funcționează acum?",
        en: "Are applications and internet access working now?",
      },
      yesLabel: { ro: "Da, funcționează", en: "Yes, working" },
      noLabel: { ro: "Nu, DNS-ul tot nu răspunde", en: "No, DNS still failing" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-3-mapped-drives",
      title: {
        ro: "Reconectează unitățile de rețea SMB și verifică portul 445",
        en: "Reconnect SMB mapped drives & verify TCP port 445",
      },
      instruction: {
        ro: "Verifică sesiunile SMB active și portul 445 către NAS. Dacă parola de domeniu a fost schimbată recent, șterge sesiunea blocată și remapează unitatea.",
        en: "Inspect active SMB mappings and verify TCP port 445 to the NAS. If your domain password changed recently, clear stale sessions and reconnect.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică portul SMB 445 și listează unitățile mapate",
          en: "Test SMB port 445 and inspect mapped drives",
        },
        code: `net use\nTest-NetConnection -ComputerName 10.10.20.10 -Port 445`,
      },
      safetyNote: {
        ro: "Nu folosi `net use * /delete` dacă ai fișiere Excel/ERP deschise de pe server — salvează-le mai întâi local.",
        en: "Do not run `net use * /delete` while Excel/ERP files are open from network shares — save work locally first.",
      },
      question: {
        ro: "Ai recăpătat accesul la folderele partajate de pe server/NAS?",
        en: "Have you regained access to the shared folders on the server/NAS?",
      },
      yesLabel: { ro: "Da, acces restabilit", en: "Yes, access restored" },
      noLabel: { ro: "Nu, acces respins / timeout", en: "No, access denied / timeout" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: { ro: "Conectivitate rețea restabilită", en: "Network Connectivity Restored" },
      instruction: {
        ro: "Conexiunea LAN/DNS și unitățile de rețea funcționează. Apasă „Problema a fost rezolvată”.",
        en: "LAN/DNS connectivity and network drives are working. Click 'Issue Resolved' below.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare către Infrastructură Rețea", en: "Escalate to Infrastructure Team" },
      instruction: {
        ro: "Există o posibilă problemă de VLAN, port switch, server DHCP/DNS sau permisiuni AD/SMB. Escalează tichetul — va fi rutat automat către echipa de Infrastructură.",
        en: "There may be a switch port VLAN issue, DHCP/DNS outage, or AD/SMB permission error. Escalate now — the ticket will auto-route to Infrastructure.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
