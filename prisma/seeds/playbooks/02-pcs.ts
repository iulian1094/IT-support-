import type { PlaybookSeedInput } from "./01-laptops";

export const pcsPlaybook: PlaybookSeedInput = {
  category: "PCS",
  slug: "pcs-no-post-black-screen",
  titleRo: "PC-uri (Desktop) — Fără POST / Ecran Negru la Pornire",
  titleEn: "PCs (Desktops) — No POST / Black Screen Triage",
  summaryRo:
    "Triaj pas cu pas pentru stații desktop (Dell OptiPlex / HP ProDesk) care nu afișează imagine pe monitor, nu trec de POST sau emit coduri LED/beep.",
  summaryEn:
    "Step-by-step hardware triage for desktop workstations (Dell OptiPlex / HP ProDesk) showing a black screen, failing POST, or blinking diagnostic LEDs.",
  deflectionCount: 11,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Verifică alimentarea UPS / priză și LED-ul butonului Power",
        en: "Check UPS / wall power and the PC Power button LED",
      },
      instruction: {
        ro: "Verifică dacă UPS-ul este pornit (fără alarmă roșie), cablul de alimentare este introdus ferm în sursa PC-ului, iar întrerupătorul din spatele sursei (dacă există) este pe poziția I (ON).",
        en: "Confirm the UPS is powered on (no red fault alarm), the power cord is firmly seated in the PC PSU, and the rear PSU switch (if present) is set to I (ON).",
      },
      safetyNote: {
        ro: "Nu deschide carcasa unității desktop și nu atinge sursa de alimentare cât timp cablul 220V este conectat.",
        en: "Never open the desktop chassis or touch internal components while the AC power cable is plugged in.",
      },
      question: {
        ro: "Se aprinde vreun LED pe unitatea PC sau se aud ventilatoarele pornind când apeși Power?",
        en: "Do any LEDs light up on the PC chassis or do the fans spin when pressing Power?",
      },
      yesLabel: { ro: "Da, PC-ul primește curent", en: "Yes, PC has power" },
      noLabel: { ro: "Nu, nicio reacție", en: "No, completely dead" },
      yesNextStepId: "step-2-display",
      noNextStepId: "step-2-power-drain",
    },
    {
      id: "step-2-power-drain",
      title: {
        ro: "Descărcare electrică (Flea Power Drain) și testare priză directă",
        en: "Perform Flea Power Drain & bypass power strip",
      },
      instruction: {
        ro: "1. Scoate cablul de alimentare din spatele PC-ului.\n2. Ține apăsat butonul Power de pe carcasă timp de 15 secunde.\n3. Conectează PC-ul direct într-o priză verificată (sau alt port al UPS-ului) și încearcă pornirea.",
        en: "1. Unplug the AC power cable from the back of the PC.\n2. Hold the front chassis Power button down for 15 seconds.\n3. Plug the PC directly into a known-good outlet (or different UPS socket) and press Power.",
      },
      question: {
        ro: "Unitatea PC pornește acum (LED-uri și ventilatoare active)?",
        en: "Does the PC power on now (LEDs and fans active)?",
      },
      yesLabel: { ro: "Da, a pornit", en: "Yes, it powered on" },
      noLabel: { ro: "Nu, sursă / placă defectă", en: "No, likely PSU/board fault" },
      yesNextStepId: "step-2-display",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-display",
      title: {
        ro: "Verifică monitorul, intrarea video (Input) și LED-ul Caps Lock",
        en: "Check monitor input source & keyboard Caps Lock response",
      },
      instruction: {
        ro: "Apasă tasta Caps Lock de pe tastatură de 2–3 ori și observă dacă LED-ul Caps Lock se aprinde/stinge. Verifică din meniul monitorului că sursa selectată corespunde cablului (DisplayPort / HDMI) și că cablul nu este slăbit.",
        en: "Press Caps Lock 2–3 times and check whether the Caps Lock LED toggles. Verify on the monitor OSD menu that the active input matches your cable (DisplayPort / HDMI) and re-seat both cable ends.",
      },
      question: {
        ro: "LED-ul Caps Lock răspunde (PC-ul a bootat Windows), dar ecranul rămâne negru?",
        en: "Does Caps Lock toggle (PC booted Windows), while the screen stays black?",
      },
      yesLabel: { ro: "Da, Caps Lock răspunde", en: "Yes, Caps Lock toggles" },
      noLabel: { ro: "Nu, Caps Lock nu răspunde", en: "No, Caps Lock unresponsive" },
      yesNextStepId: "step-3-gpu-reset",
      noNextStepId: "step-3-beep-codes",
    },
    {
      id: "step-3-gpu-reset",
      title: {
        ro: "Resetează driverul video Windows (Win + Ctrl + Shift + B)",
        en: "Reset Windows graphics driver (Win + Ctrl + Shift + B)",
      },
      instruction: {
        ro: "Apasă simultan combinația de taste `Win + Ctrl + Shift + B`. Vei auzi un scurt beep, iar driverul video se va reinițializa. Încearcă și `Win + P` urmat de `Enter` pentru a comuta ieșirea pe monitorul principal.",
        en: "Press `Win + Ctrl + Shift + B` simultaneously. You should hear a short beep as Windows resets the GPU driver. Also try `Win + P` followed by `Enter` to restore primary display output.",
      },
      command: {
        shell: "CMD",
        label: {
          ro: "Combinație tastatură resetare driver video",
          en: "Keyboard shortcut to reset graphics driver",
        },
        code: `Win + Ctrl + Shift + B   (Windows GPU Driver Reset)\nWin + P -> Enter         (Switch Display Projection)`,
      },
      question: {
        ro: "A apărut imaginea pe monitor?",
        en: "Did the display image return?",
      },
      yesLabel: { ro: "Da, imaginea a revenit", en: "Yes, display is back" },
      noLabel: { ro: "Nu, ecranul rămâne negru", en: "No, still black screen" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-3-beep-codes",
      title: {
        ro: "Deconectează perifericele USB externe și notează codul LED (amber/alb)",
        en: "Disconnect external USB peripherals & note diagnostic LED pattern",
      },
      instruction: {
        ro: "Deconectează toate stick-urile USB, cititoarele de coduri de bare, imprimantele și hard disk-urile externe (lasă doar monitorul și tastatura), apoi repornește PC-ul. Dacă butonul Power clipește portocaliu (ex: 2 clipiri portocalii + 3 albe pe Dell OptiPlex), notează secvența pentru IT.",
        en: "Unplug all USB drives, barcode scanners, printers, and external HDDs (leave only monitor and keyboard), then reboot. If the Power LED blinks amber/white (e.g., 2 amber + 3 white on Dell OptiPlex), record the blink pattern for IT.",
      },
      question: {
        ro: "PC-ul a trecut de POST și afișează logo-ul Dell/HP sau Windows?",
        en: "Did the PC pass POST and display the Dell/HP logo or Windows?",
      },
      yesLabel: { ro: "Da, PC-ul a pornit", en: "Yes, PC booted" },
      noLabel: { ro: "Nu, rămâne blocat fără POST", en: "No, still no POST" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: { ro: "Stație Desktop funcțională", en: "Desktop Workstation Restored" },
      instruction: {
        ro: "PC-ul afișează imagine și funcționează normal. Apasă „Problema a fost rezolvată” pentru a închide ghidul.",
        en: "The desktop workstation is displaying normally. Click 'Issue Resolved' to complete this playbook.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare hardware către Field Support", en: "Hardware Escalation to Field Support" },
      instruction: {
        ro: "Este necesară intervenția fizică a unui tehnician IT pentru verificarea modulelor RAM, a sursei (PSU) sau a plăcii de bază. Escalează pentru a deschide un tichet cu prioritate ridicată.",
        en: "Physical IT technician intervention is required to inspect RAM seating, PSU output, or motherboard fault codes. Escalate now with all completed checks attached.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
