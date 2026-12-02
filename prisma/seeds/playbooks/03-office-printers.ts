import type { PlaybookSeedInput } from "./01-laptops";

export const officePrintersPlaybook: PlaybookSeedInput = {
  category: "OFFICE_PRINTERS",
  slug: "office-printers-spooler",
  titleRo: "Imprimante Birou & Depozit — Coadă Blocată (Print Spooler) & Status Offline",
  titleEn: "Office & Warehouse Printers — Stuck Print Spooler & Offline Queue",
  summaryRo:
    "Procedură rapidă pentru deblocarea cozii de tipărire Windows (net stop spooler), rezolvarea imprimantelor HP/Brother/Zebra care apar Offline și verificarea conectivității IP.",
  summaryEn:
    "Quick fix for clearing stuck Windows print queues (net stop spooler), recovering HP/Brother/Zebra printers stuck in Offline mode, and checking TCP/IP reachability.",
  deflectionCount: 24,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Verifică starea fizică a imprimantei (hârtie, toner, erori pe ecran)",
        en: "Check physical printer status (paper, toner, front-panel alerts)",
      },
      instruction: {
        ro: "Verifică display-ul imprimantei de birou sau depozit (HP LaserJet, Brother, Zebra AWB). Asigură-te că nu există blocaj de hârtie (Paper Jam), tăvița are hârtie/etichete și nu apare mesajul „Cover Open”.",
        en: "Inspect the office or warehouse printer panel (HP LaserJet, Brother, Zebra label printer). Ensure there is no Paper Jam, tray has paper/labels, and no 'Cover Open' warning is displayed.",
      },
      question: {
        ro: "Imprimanta este pornită, fără erori fizice pe ecran (status Ready)?",
        en: "Is the printer powered on with no physical errors (status Ready)?",
      },
      yesLabel: { ro: "Da, status Ready", en: "Yes, status Ready" },
      noLabel: { ro: "Nu, are eroare hardware/jam", en: "No, physical error/jam" },
      yesNextStepId: "step-2-spooler",
      noNextStepId: "step-2-physical",
    },
    {
      id: "step-2-physical",
      title: {
        ro: "Remediază blocajul și repornește imprimanta",
        en: "Clear jam / reload media and power-cycle printer",
      },
      instruction: {
        ro: "Deschide capacul frontal, scoate ușor hârtia blocată în direcția de tragere fără a o rupe, închide ferm capacul și repornește imprimanta din butonul Power.",
        en: "Open the front access door, gently pull jammed paper in the feed direction without tearing, close the cover firmly, and power-cycle the printer.",
      },
      safetyNote: {
        ro: "Atenție: cuptorul (fuser-ul) imprimantelor laser atinge temperaturi ridicate. Nu atinge rolele metalice interne.",
        en: "Warning: laser printer fuser assemblies run very hot. Avoid touching internal metal rollers.",
      },
      question: {
        ro: "Imprimanta afișează acum Ready și tipărește?",
        en: "Does the printer now show Ready and print?",
      },
      yesLabel: { ro: "Da, tipărește", en: "Yes, printing works" },
      noLabel: { ro: "Nu, eroarea persistă", en: "No, error persists" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-spooler",
      title: {
        ro: "Resetează serviciul Windows Print Spooler și curăță coada blocată",
        en: "Restart Windows Print Spooler & purge stuck queue files",
      },
      instruction: {
        ro: "Deschide Command Prompt ca Administrator și rulează secvența de mai jos pentru a opri serviciul Spooler, a șterge job-urile corupte din `C:\\Windows\\System32\\spool\\PRINTERS` și a reporni serviciul.",
        en: "Open Command Prompt as Administrator and run the sequence below to stop the Spooler service, clear corrupted jobs in `C:\\Windows\\System32\\spool\\PRINTERS`, and restart the service.",
      },
      command: {
        shell: "CMD",
        label: {
          ro: "Oprire Spooler, curățare coadă și repornire",
          en: "Stop Spooler, clear stuck jobs, and restart",
        },
        code: `net stop spooler\ndel /Q /F /S "%systemroot%\\System32\\spool\\PRINTERS\\*.*"\nnet start spooler`,
      },
      question: {
        ro: "După curățarea spooler-ului, documentele se tipăresc normal?",
        en: "Do documents print normally after clearing the spooler?",
      },
      yesLabel: { ro: "Da, tipărește normal", en: "Yes, prints normally" },
      noLabel: { ro: "Nu, imprimanta apare Offline", en: "No, still Offline" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-3-network",
    },
    {
      id: "step-3-network",
      title: {
        ro: "Verifică IP-ul imprimantei și dezactivează „Use Printer Offline” / SNMP",
        en: "Ping printer IP & check 'Use Printer Offline' / WSD port",
      },
      instruction: {
        ro: "Verifică în PowerShell adresa IP a portului imprimantei și testează conectivitatea (înlocuiește IP-ul cu cel de pe eticheta imprimantei, ex. `192.168.10.51`). Verifică de asemenea în Control Panel -> Devices and Printers ca opțiunea „Use Printer Offline” să fie debifată.",
        en: "List configured printer ports in PowerShell and test TCP port 9100 reachability (replace IP with the label IP, e.g., `192.168.10.51`). Also ensure 'Use Printer Offline' is unchecked in Printer Queue settings.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Listează porturile imprimantelor și testează portul 9100",
          en: "List printer ports and test RAW port 9100",
        },
        code: `Get-Printer | Select-Object Name, PrinterStatus, PortName | Format-Table -AutoSize\nTest-NetConnection -ComputerName 192.168.10.51 -Port 9100`,
      },
      question: {
        ro: "Test-NetConnection a returnat TcpTestSucceeded : True și tipărirea funcționează?",
        en: "Did Test-NetConnection return TcpTestSucceeded : True and printing succeed?",
      },
      yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
      noLabel: { ro: "Nu, IP inaccesibil / port WSD blocat", en: "No, IP unreachable / port issue" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: { ro: "Tipărire restabilită", en: "Printing Restored" },
      instruction: {
        ro: "Coada de tipărire a fost deblocată și imprimanta funcționează. Apasă „Problema a fost rezolvată”.",
        en: "The print queue is clear and printing is working again. Click 'Issue Resolved' below.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare către Field Support", en: "Escalate to Field Support" },
      instruction: {
        ro: "Imprimanta necesită reconfigurare port TCP/IP, înlocuire driver sau service mecanic din partea echipei Field Support. Escalează tichetul cu pașii deja executați.",
        en: "The printer requires TCP/IP port reconfiguration, driver replacement, or mechanical service by Field Support. Escalate to submit your pre-filled ticket.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
