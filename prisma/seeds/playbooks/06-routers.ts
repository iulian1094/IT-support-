import type { PlaybookSeedInput } from "./01-laptops";

export const routersPlaybook: PlaybookSeedInput = {
  category: "ROUTERS",
  slug: "routers-wan-failover-links",
  titleRo: "Routere — Failover WAN & Diagnostic LED-uri Porturi (MikroTik / Cisco)",
  titleEn: "Routers — WAN Failover & Port Link-Light Diagnostics (MikroTik / Cisco)",
  summaryRo:
    "Verificarea conexiunii principale de fibră (DIGI/Orange), comutarea pe link-ul de backup WAN2 (4G/Fibră secundară) și interpretarea LED-urilor fizice ale porturilor.",
  summaryEn:
    "Verify primary fiber WAN link (DIGI/Orange), confirm automatic WAN2 backup failover, and diagnose physical Ethernet/SFP port link lights on MikroTik/Cisco routers.",
  deflectionCount: 9,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Inspectează LED-urile fizice pe router și pe media-converter-ul ISP (ONT)",
        en: "Inspect physical LEDs on the router & ISP fiber ONT / media converter",
      },
      instruction: {
        ro: "Verifică rack-ul de comunicații (Sediu Rădăuți / Depozit):\n• Pe ONT-ul ISP (DIGI/Orange): LED-ul `PON/OPTICAL` trebuie să fie verde continuu. Dacă LED-ul `LOS` clipește roșu, fibra optică externă este întreruptă.\n• Pe router (portul WAN1 / SFP1 și porturile LAN uplink): LED-ul de link trebuie să fie aprins verde/chihlimbar.",
        en: "Inspect the communications rack (HQ Rădăuți / Warehouse):\n• On the ISP ONT: `PON/OPTICAL` must be solid green. A blinking red `LOS` LED indicates an upstream fiber cut.\n• On the router (WAN1 / SFP1 and LAN uplink ports): link LEDs must be lit.",
      },
      safetyNote: {
        ro: "Nu scoate niciodată cablurile patch din porturile marcate TRUNK / UPLINK și nu apăsa butonul RESET din spate (șterge configurația routerului!).",
        en: "Never unplug labeled TRUNK / UPLINK cables and NEVER press the rear recessed RESET pinhole (wipes router config!).",
      },
      question: {
        ro: "ONT-ul ISP are LED-ul LOS roșu sau portul WAN1 de pe router nu are deloc lumină de link?",
        en: "Is the ISP ONT showing a red LOS light, or is the router WAN1 port completely dark?",
      },
      yesLabel: { ro: "Da, WAN1 picat / LOS roșu", en: "Yes, WAN1 down / red LOS" },
      noLabel: { ro: "Nu, LED-urile WAN sunt verzi", en: "No, WAN LEDs are green" },
      yesNextStepId: "step-2-failover",
      noNextStepId: "step-2-trace",
    },
    {
      id: "step-2-failover",
      title: {
        ro: "Verifică dacă failover-ul pe WAN2 (Backup ISP / LTE) a preluat traficul",
        en: "Verify whether WAN2 (Backup ISP / LTE) failover took over",
      },
      instruction: {
        ro: "Testează din terminal dacă există conectivitate externă prin ruta de backup WAN2 și verifică IP-ul public activ (pentru a confirma pe ce ISP iese sediul).",
        en: "Test external reachability and inspect the active egress public IP to confirm whether the site failed over to the secondary ISP / LTE backup.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică conectivitatea externă și IP-ul public de ieșire",
          en: "Test external connectivity and check active egress public IP",
        },
        code: `Test-Connection 1.1.1.1 -Count 4\n(Invoke-RestMethod -Uri "https://api.ipify.org?format=json").ip`,
      },
      question: {
        ro: "Internetul funcționează pe linia de backup WAN2 (cu viteză redusă, dar activ)?",
        en: "Is internet reachable via the WAN2 backup link?",
      },
      yesLabel: { ro: "Da, failover WAN2 activ", en: "Yes, WAN2 failover active" },
      noLabel: { ro: "Nu, ambele WAN sunt picate", en: "No, both WAN links down" },
      yesNextStepId: "step-3-isp-ticket",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-3-isp-ticket",
      title: {
        ro: "Repornire controlată ONT ISP (doar dacă LOS nu este roșu) sau deschidere tichet ISP",
        en: "Controlled ISP ONT reboot (if no fiber cut) & notify Infrastructure",
      },
      instruction: {
        ro: "Deoarece WAN2 menține activitatea firmei, poți reporni doar ONT-ul de pe linia primară (deconectare alimentare 15 secunde, dacă LED-ul LOS NU este roșu). Dacă fibra este tăiată (LOS roșu), escalează imediat către Infrastructură pentru deschiderea tichetului la ISP.",
        en: "Since WAN2 keeps operations online, you may power-cycle only the primary ISP ONT for 15 seconds (only if LOS is not red). If LOS is red (fiber cut), escalate immediately to Infrastructure to log an ISP outage ticket.",
      },
      question: {
        ro: "Linia primară WAN1 și-a revenit după repornirea ONT-ului?",
        en: "Did the primary WAN1 link recover after rebooting the ONT?",
      },
      yesLabel: { ro: "Da, WAN1 a revenit", en: "Yes, WAN1 recovered" },
      noLabel: { ro: "Nu, necesită tichet ISP / IT", en: "No, needs ISP / IT escalation" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-trace",
      title: {
        ro: "Verifică ruta și latența către Gateway și internet (tracert / RouterOS)",
        en: "Run traceroute to Gateway & external target to isolate packet loss",
      },
      instruction: {
        ro: "Rulează un traceroute rapid pentru a vedea dacă pachetele se opresc la routerul intern (`10.10.0.1`) sau în rețeaua ISP-ului. Tehnicienii cu acces RouterOS pot verifica și tabela de rute active.",
        en: "Run a quick traceroute to determine if packets drop at the internal gateway (`10.10.0.1`) or upstream at the ISP. Technicians with RouterOS access can inspect active routes.",
      },
      command: {
        shell: "RouterOS / CLI",
        label: {
          ro: "Comenzi diagnostic rutare (Windows CMD + MikroTik RouterOS)",
          en: "Routing diagnostics (Windows CMD + MikroTik RouterOS)",
        },
        code: `# Windows CMD:\ntracert -d -h 8 8.8.8.8\n\n# MikroTik RouterOS (IT Tech only):\n/ip route print where active=yes\n/interface ethernet monitor ether1,sfp-sfpplus1 once`,
      },
      question: {
        ro: "Problema era locală / temporară și conexiunea către internet a revenit?",
        en: "Was the issue transient and is internet routing working now?",
      },
      yesLabel: { ro: "Da, rutele sunt stabile", en: "Yes, routing is stable" },
      noLabel: { ro: "Nu, pierderi pachete / rutare blocată", en: "No, packet loss / routing down" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: { ro: "Conectivitate WAN/Router verificată", en: "Router / WAN Connectivity Verified" },
      instruction: {
        ro: "Link-ul routerului este operațional. Apasă „Problema a fost rezolvată”.",
        en: "Router link status is operational. Click 'Issue Resolved' below.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare CRITICĂ către Infrastructură", en: "CRITICAL Escalation to Infrastructure" },
      instruction: {
        ro: "Escalează imediat către echipa de Infrastructură cu starea LED-urilor ONT/WAN și rezultatul `tracert`. Tichetul va fi rutat automat către Infrastructură.",
        en: "Escalate immediately to Infrastructure with ONT/WAN LED observations and `tracert` output. The ticket will auto-route to Infrastructure.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
