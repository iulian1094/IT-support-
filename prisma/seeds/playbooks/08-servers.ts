import type { PlaybookSeedInput } from "./01-laptops";

export const serversPlaybook: PlaybookSeedInput = {
  category: "SERVERS",
  slug: "servers-rdp-erp-sql",
  titleRo: "Servere — RDP Refuzat & Serviciu Windows ERP / SQL Server Oprit",
  titleEn: "Servers — RDP Refused & Crashed Windows ERP / SQL Service",
  summaryRo:
    "Diagnostic pentru conexiuni Remote Desktop (RDP 3389) respinse către serverele Windows și verificarea/repornirea serviciilor critice ERP și Microsoft SQL Server.",
  summaryEn:
    "Triage refused Remote Desktop (RDP 3389) connections to Windows servers and diagnose/restart crashed ERP application or Microsoft SQL Server services.",
  deflectionCount: 12,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Testează accesibilitatea rețelei și portul RDP (3389) / SQL (1433)",
        en: "Test network reachability and RDP (3389) / SQL (1433) ports",
      },
      instruction: {
        ro: "Rulează comanda PowerShell de mai jos din stația ta (asigură-te că ești în LAN sau conectat la VPN) pentru a verifica dacă serverul ERP (`10.10.20.5`) răspunde la ping și pe porturile 3389 (RDP) și 1433 (SQL).",
        en: "Run the PowerShell check below from your workstation (on LAN or VPN) to verify whether the ERP server (`10.10.20.5`) responds on ports 3389 (RDP) and 1433 (SQL).",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică porturile RDP (3389) și SQL Server (1433)",
          en: "Test RDP (3389) and SQL Server (1433) TCP ports",
        },
        code: `Test-NetConnection -ComputerName 10.10.20.5 -Port 3389\nTest-NetConnection -ComputerName 10.10.20.5 -Port 1433`,
      },
      question: {
        ro: "Serverul răspunde pe portul 3389 (RDP), dar aplicația ERP sau conexiunea SQL eșuează?",
        en: "Does the server respond on port 3389 (RDP), while the ERP app or SQL connection fails?",
      },
      yesLabel: { ro: "Da, RDP merge dar ERP/SQL e picat", en: "Yes, RDP up but ERP/SQL down" },
      noLabel: { ro: "Nu, portul 3389 (RDP) e refuzat", en: "No, RDP port 3389 refused" },
      yesNextStepId: "step-2-services",
      noNextStepId: "step-2-rdp-check",
    },
    {
      id: "step-2-rdp-check",
      title: {
        ro: "Verifică credențialele NLA, sesiunile RDP blocate și starea serverului",
        en: "Verify NLA credentials, hung RDP sessions & remote service state",
      },
      instruction: {
        ro: "Dacă primești eroarea „CredSSP / Authentication error” sau „The remote computer requires Network Level Authentication”, verifică formatul userului (`MARELVI\\utilizator`). Dacă ai drepturi de administrator, verifică serviciul `TermService` de la distanță.",
        en: "If you see 'CredSSP / NLA error', verify the domain username format (`MARELVI\\username`). If you have admin rights, check the remote `TermService` status via PowerShell.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Interoghează sesiunile RDP active și serviciul TermService (Admin)",
          en: "Query active RDP sessions and TermService status (Admin)",
        },
        code: `qwinsta /server:10.10.20.5\nGet-Service -ComputerName 10.10.20.5 -Name "TermService" -ErrorAction SilentlyContinue`,
      },
      question: {
        ro: "Ai reușit să te conectezi prin RDP sau să identifici o sesiune blocată?",
        en: "Were you able to connect via RDP or clear the blocked session?",
      },
      yesLabel: { ro: "Da, RDP funcționează", en: "Yes, RDP works" },
      noLabel: { ro: "Nu, serverul nu răspunde / blocat", en: "No, server unresponsive" },
      yesNextStepId: "step-2-services",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-services",
      title: {
        ro: "Verifică starea serviciilor Windows ERP și Microsoft SQL Server",
        en: "Inspect Windows ERP & Microsoft SQL Server service states",
      },
      instruction: {
        ro: "Pe server (sau prin PowerShell Remoting ca Administrator IT), verifică dacă serviciile `MSSQLSERVER` / `SQLSERVERAGENT` și serviciul de aplicație ERP sunt în starea `Running`, și verifică spațiul liber pe disc (un disc `C:` sau `D:` 100% plin oprește SQL Server).",
        en: "On the server (or via PowerShell Remoting as IT Admin), verify `MSSQLSERVER` / `SQLSERVERAGENT` and the ERP service are `Running`, and check free disk space (a full `C:` or `D:` volume halts SQL Server).",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică serviciile SQL/ERP și spațiul liber pe volume",
          en: "Check SQL/ERP services and free disk space",
        },
        code: `Get-Service -Name "MSSQL*","SQLSERVERAGENT","MarelviERP*" -ErrorAction SilentlyContinue | Format-Table Name, Status, StartType\nGet-PSDrive -PSProvider FileSystem | Select-Object Name, @{N="FreeGB";E={[math]::Round($_.Free/1GB,2)}}`,
      },
      safetyNote: {
        ro: "CRITICAL: Nu forța repornirea serverului fizic (hard reboot) cât timp baza de date SQL procesează tranzacții fiscale/facturare. Folosește doar `Restart-Service` după verificarea log-urilor.",
        en: "CRITICAL: Never hard-reboot the physical server while SQL Server is committing billing/fiscal transactions. Only restart stopped services after checking disk space.",
      },
      question: {
        ro: "Există servicii SQL/ERP oprite (Stopped) și spațiu suficient pe disc (> 5 GB)?",
        en: "Are SQL/ERP services Stopped while disk space is healthy (> 5 GB free)?",
      },
      yesLabel: { ro: "Da, serviciu oprit — repornesc", en: "Yes, service stopped — restart" },
      noLabel: { ro: "Nu, disc plin / eroare critică", en: "No, disk full / critical fault" },
      yesNextStepId: "step-3-restart-service",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-3-restart-service",
      title: {
        ro: "Repornește serviciul ERP / SQL și inspectează ultimele erori din Event Viewer",
        en: "Restart the stopped ERP / SQL service & review Event Viewer logs",
      },
      instruction: {
        ro: "Pornește serviciul oprit și inspectează ultimele 10 erori din Application Event Log pentru a identifica cauza opririi.",
        en: "Start the stopped service and check the latest 10 errors in the Application Event Log to capture the root cause.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Pornește serviciul SQL/ERP și citește ultimele erori Application Log",
          en: "Start SQL/ERP service and read recent Application Log errors",
        },
        code: `Start-Service -Name "MSSQLSERVER" -ErrorAction SilentlyContinue\nGet-EventLog -LogName Application -EntryType Error -Newest 10 | Format-Table TimeGenerated, Source, Message -Wrap`,
      },
      question: {
        ro: "Serviciul a pornit stabil și utilizatorii se pot autentifica în ERP?",
        en: "Did the service start cleanly and can users sign in to ERP?",
      },
      yesLabel: { ro: "Da, ERP / SQL operațional", en: "Yes, ERP / SQL operational" },
      noLabel: { ro: "Nu, serviciul cade din nou", en: "No, service crashes again" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: { ro: "Server și servicii ERP/SQL restabilite", en: "Server & ERP/SQL Services Restored" },
      instruction: {
        ro: "Accesul RDP și serviciile ERP/SQL sunt din nou funcționale. Apasă „Problema a fost rezolvată”.",
        en: "RDP access and ERP/SQL services are operational. Click 'Issue Resolved' below.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare CRITICĂ către Infrastructură Servere", en: "CRITICAL Escalation to Server Infrastructure" },
      instruction: {
        ro: "Serverul necesită intervenție imediată prin iDRAC/iLO, eliberare spațiu/trunchiere log-uri SQL sau analiză dump-uri. Escalează cu prioritate CRITICAL — tichetul se rutează automat către Infrastructură.",
        en: "The server requires immediate iDRAC/iLO console access, SQL log/disk recovery, or crash analysis. Escalate with CRITICAL priority — auto-routed to Infrastructure.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
