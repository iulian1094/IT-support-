import type { PlaybookSeedInput } from "./01-laptops";

export const datecsPrintersPlaybook: PlaybookSeedInput = {
  category: "DATECS_PRINTERS",
  slug: "datecs-dude-com-port",
  titleRo: "Imprimante Fiscale Datecs — Eroare DUDE & Nepotrivire Port COM (FP700/FP800/DP150/DP25/WP50/WP500)",
  titleEn: "Datecs Fiscal Printers — DUDE Communication Failure & COM Port Mismatch (FP700/FP800/DP150/DP25/WP50/WP500)",
  summaryRo:
    "Diagnostic specializat pentru casele de marcat și imprimantele fiscale/termice Datecs (FP700, FP800, DP150, DP25, WP50, WP500) conectate prin DUDE (Datecs Universal Driver Engine) la ERP/POS.",
  summaryEn:
    "Specialized troubleshooting for Datecs fiscal & thermal printers (FP700, FP800, DP150, DP25, WP50, WP500) experiencing DUDE (Datecs Universal Driver Engine) errors or COM port mismatches.",
  deflectionCount: 31,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Verifică starea casei/imprimantei Datecs (rolă hârtie, mod PC/Fiscal, raport Z)",
        en: "Check Datecs fiscal unit state (paper roll, PC/Fiscal mode, Z-report)",
      },
      instruction: {
        ro: "Verifică pe dispozitivul Datecs (FP700 / FP800 / DP150 / DP25 / WP50 / WP500):\n1. Rola de hârtie termică este montată corect (partea termosensibilă în jos) și capacul este închis ferm.\n2. Pe modelele DP25 / DP150 / WP50 / WP500, aparatul este trecut în modul „Legătură PC” (PC Mode).\n3. Nu a trecut termenul de 24h fără Raport Z (eroare „Z Report Required”).",
        en: "Inspect the Datecs device (FP700 / FP800 / DP150 / DP25 / WP50 / WP500):\n1. Thermal paper roll is loaded correctly and the cover is latched tightly.\n2. On DP25 / DP150 / WP50 / WP500 models, confirm the unit is switched to 'PC Link / PC Mode'.\n3. Verify a mandatory 24h Z-Report is not blocking new fiscal receipts.",
      },
      safetyNote: {
        ro: "CRITICAL FISCAL: Nu opri alimentarea imprimantei Datecs în timpul tipăririi unui bon fiscal deschis și nu emite Raport Z în mijlocul zilei fără acordul casieriei/contabilității.",
        en: "FISCAL SAFETY: Never cut power to a Datecs fiscal printer mid-receipt, and do not issue a Z-Report mid-shift without cashier/accounting approval.",
      },
      question: {
        ro: "Aparatul Datecs este în modul corect, cu hârtie și fără eroare de Raport Z?",
        en: "Is the Datecs unit in the right mode, loaded with paper, and clear of Z-Report locks?",
      },
      yesLabel: { ro: "Da, aparatul este pregătit", en: "Yes, unit is ready" },
      noLabel: { ro: "Nu, avea rolă/mod incorect", en: "No, fixed roll/mode" },
      yesNextStepId: "step-2-com-port",
      noNextStepId: "step-2-retest-pos",
    },
    {
      id: "step-2-retest-pos",
      title: {
        ro: "Retestează emiterea unui bon nefiscal din aplicația ERP/POS",
        en: "Retest a non-fiscal diagnostic slip from ERP/POS",
      },
      instruction: {
        ro: "După corectarea rolei de hârtie sau a modului PC, trimite un test de comunicare / bon nefiscal din aplicația de vânzare.",
        en: "After fixing the paper roll or switching to PC Mode, trigger a communication test / non-fiscal slip from the POS application.",
      },
      question: {
        ro: "Comunicarea cu imprimanta Datecs funcționează acum?",
        en: "Is communication with the Datecs printer working now?",
      },
      yesLabel: { ro: "Da, funcționează", en: "Yes, working" },
      noLabel: { ro: "Nu, apare eroare DUDE / COM", en: "No, DUDE / COM error persists" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-2-com-port",
    },
    {
      id: "step-2-com-port",
      title: {
        ro: "Identifică portul COM real alocat de Windows (FTDI / Silicon Labs / Datecs USB)",
        en: "Identify the active Windows COM port (FTDI / Silicon Labs / Datecs USB)",
      },
      instruction: {
        ro: "Când cablul USB este mutat în alt port al PC-ului, Windows alocă adesea un alt număr COM (ex: de la COM3 la COM6), iar DUDE rămâne configurat pe portul vechi. Rulează comanda PowerShell de mai jos pentru a vedea portul COM activ.",
        en: "Moving the USB cable to a different PC port often causes Windows to assign a new COM number (e.g., COM3 -> COM6), breaking DUDE's saved port. Run the PowerShell command below to list active COM ports.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Listează toate porturile seriale COM (FTDI / CP210x / Datecs)",
          en: "List all active COM serial ports (FTDI / CP210x / Datecs)",
        },
        code: `Get-CimInstance Win32_PnPEntity | Where-Object { $_.Name -match "\\(COM\\d+\\)" } | Select-Object Name, Status | Format-Table -AutoSize`,
      },
      question: {
        ro: "Apare un port COM valid (ex. USB Serial Port (COM4) / Silicon Labs CP210x) cu status OK?",
        en: "Do you see a valid COM port (e.g., USB Serial Port (COM4) / Silicon Labs CP210x) with Status OK?",
      },
      yesLabel: { ro: "Da, portul COM este vizibil", en: "Yes, COM port is visible" },
      noLabel: { ro: "Nu apare niciun port COM", en: "No COM port detected" },
      yesNextStepId: "step-3-dude-config",
      noNextStepId: "step-3-usb-cable",
    },
    {
      id: "step-3-usb-cable",
      title: {
        ro: "Verifică cablul USB / RS-232 și repornește dispozitivul Datecs",
        en: "Re-seat USB / RS-232 cable & power-cycle Datecs unit",
      },
      instruction: {
        ro: "Deconectează cablul USB din spatele PC-ului, conectează-l într-un port USB direct de pe placa de bază (evită hub-urile USB pasive), repornește imprimanta Datecs și rulează din nou comanda de verificare port COM.",
        en: "Unplug the USB cable from the PC, plug it directly into a rear motherboard USB port (avoid unpowered USB hubs), power-cycle the Datecs printer, and re-check the COM port list.",
      },
      question: {
        ro: "Portul COM a apărut în Device Manager / PowerShell?",
        en: "Did the COM port appear in Device Manager / PowerShell?",
      },
      yesLabel: { ro: "Da, acum apare", en: "Yes, it appeared" },
      noLabel: { ro: "Nu, driver/cablu defect", en: "No, driver or cable fault" },
      yesNextStepId: "step-3-dude-config",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-3-dude-config",
      title: {
        ro: "Aliniază portul COM și Baud Rate (115200) în DUDE (Datecs Universal Driver Engine)",
        en: "Match COM port & Baud Rate (115200) in DUDE & restart service",
      },
      instruction: {
        ro: "1. Verifică procesul/serviciul `DUDE` (Datecs Universal Driver Engine) și asigură-te că portul COM din configurarea DUDE/ERP corespunde exact cu portul detectat la pasul anterior.\n2. Baud Rate standard: `115200` pentru FP700/FP800/DP150/WP500 (sau `9600` pe seriale vechi).\n3. Rulează comanda de mai jos pentru a reporni procesul DUDE blocat (dacă portul COM era ținut ocupat).",
        en: "1. Verify `DUDE` (Datecs Universal Driver Engine) is configured with the exact COM port detected in the previous step.\n2. Standard Baud Rate: `115200` for FP700/FP800/DP150/WP500 (or `9600` on legacy serial).\n3. Run the command below to restart a hung DUDE process that may be locking the COM port.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică și eliberează blocajul DUDE pe portul COM",
          en: "Inspect and restart hung DUDE processes locking COM port",
        },
        code: `Get-Process -Name "*dude*" -ErrorAction SilentlyContinue | Format-Table Name, Id, Responding\nStop-Process -Name "DUDE" -Force -ErrorAction SilentlyContinue\nStart-Sleep -Seconds 2`,
      },
      safetyNote: {
        ro: "După oprirea procesului blocat, redeschide aplicația DUDE / POS și efectuează un „Test Connect” pe portul COM confirmat.",
        en: "After terminating a hung DUDE process, relaunch DUDE / POS and run 'Test Connect' on the confirmed COM port.",
      },
      question: {
        ro: "DUDE comunică cu imprimanta Datecs și bonul de test a fost tipărit?",
        en: "Is DUDE communicating with the Datecs printer and did the test slip print?",
      },
      yesLabel: { ro: "Da, DUDE funcționează", en: "Yes, DUDE works" },
      noLabel: { ro: "Nu, eroare protocol / ANAF", en: "No, protocol / fiscal error" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: {
        ro: "Imprimantă fiscală Datecs operațională",
        en: "Datecs Fiscal Printer Operational",
      },
      instruction: {
        ro: "Comunicarea DUDE <-> Datecs a fost restabilită. Apasă „Problema a fost rezolvată” pentru a închide ghidul.",
        en: "DUDE <-> Datecs communication is restored. Click 'Issue Resolved' to record this resolution.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: {
        ro: "Escaladare prioritară către Field Support (Fiscal / Datecs)",
        en: "Priority Escalation to Field Support (Fiscal / Datecs)",
      },
      instruction: {
        ro: "Problema necesită intervenția echipei Field Support (reinstalare driver FTDI/DUDE, verificare memorie fiscală/jurnal electronic sau conectare service autorizat Datecs). Escalează acum — tichetul va fi rutat automat către Field Support.",
        en: "This requires Field Support intervention (FTDI/DUDE reinstall, fiscal memory/EJ check, or authorized Datecs service). Escalate now — the ticket will auto-route to Field Support.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
