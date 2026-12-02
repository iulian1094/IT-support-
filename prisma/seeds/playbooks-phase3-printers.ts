import type { PlaybookSeedInput } from "./playbooks/01-laptops";
import type { PlaybookStep } from "../../src/types/playbook";

const terminalResolved = (ro: string, en: string): PlaybookStep => ({
  id: "step-resolved",
  title: { ro: "Problemă rezolvată", en: "Issue Resolved" },
  instruction: { ro, en },
  isTerminal: true,
  outcome: "RESOLVED",
});

const terminalEscalate = (ro: string, en: string): PlaybookStep => ({
  id: "step-escalate",
  title: { ro: "Escaladare către Field Support", en: "Escalate to Field Support" },
  instruction: { ro, en },
  isTerminal: true,
  outcome: "ESCALATE",
});

export const PRINTERS_PHASE3_PLAYBOOKS: PlaybookSeedInput[] = [
  // OFFICE PRINTERS #2: Paper jams & fuser errors
  {
    category: "OFFICE_PRINTERS",
    slug: "office-printers-paper-jam-fuser",
    titleRo: "Imprimante Birou — Blocaj Hârtie (Paper Jam) & Eroare Fuser (50.x)",
    titleEn: "Office Printers — Paper Jam & Fuser Error (50.x) Recovery",
    summaryRo:
      "Îndepărtarea sigură a hârtiei blocate pe imprimantele HP LaserJet / Brother și triajul erorilor de cuptor (Fuser Error 50.x).",
    summaryEn:
      "Safe paper jam clearance on HP LaserJet / Brother printers and triage for fuser heater errors (50.x).",
    deflectionCount: 15,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Identifică zona blocajului și verifică dacă apare cod Fuser (50.x)",
          en: "Check jam zone or Fuser error code (50.x) on display",
        },
        instruction: {
          ro: "Citește mesajul de pe display-ul imprimantei: dacă afișează **50.2 / 50.4 Fuser Error**, cuptorul nu atinge temperatura optimă (adesea cauzat de conectarea într-un UPS subdimensionat).",
          en: "Read the printer panel: **50.2 / 50.4 Fuser Error** indicates a fuser power/heater issue (often caused by plugging a laser printer into a small UPS).",
        },
        safetyNote: {
          ro: "ATENTIE: Nu conecta imprimantele laser la UPS-uri de birou (600-800VA) — cuptorul consumă vârfuri >1000W și poate avaria atât UPS-ul cât și fuser-ul.",
          en: "WARNING: Never plug laser printers into standard desk UPS units (600–800VA) — fuser surges exceed 1000W.",
        },
        question: {
          ro: "Imprimanta afișează o eroare de tip Fuser (50.x) sau doar blocaj fizic de hârtie?",
          en: "Is the printer showing a Fuser Error (50.x) or a standard Paper Jam?",
        },
        yesLabel: { ro: "Eroare Fuser (50.x)", en: "Fuser Error (50.x)" },
        noLabel: { ro: "Blocaj hârtie (Paper Jam)", en: "Paper Jam" },
        yesNextStepId: "step-2-fuser",
        noNextStepId: "step-2-jam",
      },
      {
        id: "step-2-fuser",
        title: {
          ro: "Oprește imprimanta 15 minute și mută alimentarea direct în priza de perete",
          en: "Power off for 15 minutes & plug directly into wall outlet",
        },
        instruction: {
          ro: "Deconectează imprimanta de la curent 15 minute pentru răcirea cuptorului, apoi conecteaz-o direct într-o priză de perete (fără UPS/prelungitor supraîncărcat) și repornește.",
          en: "Unplug the printer for 15 minutes to let the fuser cool, plug directly into a wall outlet (bypassing UPS/strips), and power back on.",
        },
        question: {
          ro: "Eroarea 50.x a dispărut și imprimanta afișează Ready?",
          en: "Did the 50.x error clear and does the printer show Ready?",
        },
        yesLabel: { ro: "Da, status Ready", en: "Yes, Ready" },
        noLabel: { ro: "Nu, cuptor defect", en: "No, fuser assembly fault" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-jam",
        title: {
          ro: "Scoate cartușul de toner și extrage hârtia în sensul de tragere",
          en: "Remove toner cartridge & pull jammed paper in feed direction",
        },
        instruction: {
          ro: "1. Deschide capacul frontal și scoate ușor cartușul de toner.\n2. Extrage foaia blocată cu ambele mâini, fără să rămână resturi rupte pe role.\n3. Verifică tăvița și ghidajele de hârtie (A4) să fie aliniate corect, apoi închide capacul.",
          en: "1. Open the front door and gently slide out the toner cartridge.\n2. Pull jammed paper evenly with both hands, checking for torn scraps.\n3. Verify tray A4 paper guides are snug, reinstall toner, and close covers.",
        },
        question: {
          ro: "Blocajul a dispărut și pagina de test se tipărește curat?",
          en: "Did the jam clear and did a test page print cleanly?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, se blochează repetat", en: "No, jams repeatedly" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved("Imprimanta de birou este din nou operațională.", "Office printer is back online."),
      terminalEscalate(
        "Escalează către Field Support pentru înlocuire role preluare (pickup rollers) sau ansamblu Fuser.",
        "Escalate to Field Support for pickup roller or fuser assembly replacement."
      ),
    ],
  },

  // OFFICE PRINTERS #3: Thermal shipping label misalignment (Zebra)
  {
    category: "OFFICE_PRINTERS",
    slug: "office-printers-zebra-label-alignment",
    titleRo: "Imprimante Depozit (Zebra AWB) — Etichete Decalate & Calibrare Senzor Media",
    titleEn: "Warehouse Printers (Zebra AWB) — Thermal Label Misalignment & Calibration",
    summaryRo:
      "Recalibrarea senzorului optic pe imprimantele termice Zebra ZD421 / GK420d când sar etichete albe sau taie codul de bare AWB.",
    summaryEn:
      "Recalibrate media gap sensors on Zebra ZD421 / GK420d thermal printers skipping blank labels or clipping AWB barcodes.",
    deflectionCount: 21,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Verifică montarea rolei 100x150mm și senzorul galben de gap",
          en: "Check 100x150mm label roll seating & yellow gap sensor",
        },
        instruction: {
          ro: "Deschide capacul imprimantei Zebra și asigură-te că etichetele trec pe sub ghidajele galbene și direct peste senzorul central de gap (între etichete). Curăță praful de adeziv cu o lavetă uscată.",
          en: "Open the Zebra cover and ensure labels pass under the yellow media guides and directly over the centered gap sensor. Wipe away any adhesive dust.",
        },
        question: {
          ro: "Rola este așezată drept și senzorul este curat?",
          en: "Is the label roll seated straight and is the sensor clean?",
        },
        yesLabel: { ro: "Da, trec la calibrare", en: "Yes, proceed to calibration" },
        noLabel: { ro: "Nu, am re-așezat rola", en: "Re-seated roll" },
        yesNextStepId: "step-2-calibrate",
        noNextStepId: "step-2-calibrate",
      },
      {
        id: "step-2-calibrate",
        title: {
          ro: "Rulează Smart Calibration (Pause + Cancel 2 secunde)",
          en: "Run Smart Media Calibration (Hold Pause + Cancel 2s)",
        },
        instruction: {
          ro: "Cu capacul închis și imprimanta pornită (LED verde), ține apăsate simultan butoanele **Pause + Cancel (X)** timp de 2 secunde. Imprimanta va avansa 2–3 etichete pentru a măsura lungimea exactă.",
          en: "With the lid closed and green status LED on, hold **Pause + Cancel (X)** together for 2 seconds. The printer will feed 2–3 labels to auto-measure label length.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Trimite comandă ZPL de calibrare (dacă este în rețea)", en: "Send ZPL calibration command (network Zebra)" },
          code: `# ZPL Smart Calibration (~JC) către Zebra Depozit 10.10.40.62:\n$c = New-Object System.Net.Sockets.TcpClient("10.10.40.62", 9100)\n$s = $c.GetStream(); $b = [Text.Encoding]::ASCII.GetBytes("~JC\r\n")\n$s.Write($b, 0, $b.Length); $c.Close()`,
        },
        question: {
          ro: "AWB-ul de test se aliniază exact pe o singură etichetă fără etichete albe între ele?",
          en: "Does the test AWB align cleanly on a single label with no blank skips?",
        },
        yesLabel: { ro: "Da, aliniere perfectă", en: "Yes, perfectly aligned" },
        noLabel: { ro: "Nu, tot tipărește decalat", en: "No, still misaligned" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved("Imprimanta Zebra AWB este calibrată și pregătită pentru expediții.", "Zebra AWB printer is calibrated and ready for shipping."),
      terminalEscalate(
        "Escalează către Field Support pentru verificarea dimensiunii paginii în driverul ZebraDesigner (100x150mm) și curățarea capului termic.",
        "Escalate to Field Support to verify ZebraDesigner driver page size (100x150mm) and printhead."
      ),
    ],
  },

  // OFFICE PRINTERS #4: Network IP change recovery
  {
    category: "OFFICE_PRINTERS",
    slug: "office-printers-network-ip-change",
    titleRo: "Imprimante Rețea — Schimbare Adresă IP (DHCP) & Actualizare Port TCP/IP",
    titleEn: "Network Printers — Changed IP Address Recovery & TCP/IP Port Update",
    summaryRo:
      "Identificarea noii adrese IP a imprimantei după o pană de curent / resetare router și actualizarea portului Windows.",
    summaryEn:
      "Locate a printer's new IP address after a power/DHCP event and update the Windows Standard TCP/IP port.",
    deflectionCount: 10,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Tipărește pagina Network Configuration de pe imprimantă",
          en: "Print the Network Configuration page from the printer panel",
        },
        instruction: {
          ro: "Din meniul imprimantei (Settings -> Reports -> Network Configuration), tipărește pagina de stare și notează adresa **IPv4** actuală.",
          en: "From the printer menu (Settings -> Reports -> Network Configuration), print the status sheet and note the current **IPv4** address.",
        },
        question: {
          ro: "Adresa IP de pe foaia tipărită diferă de cea configurată în Windows (sau este 169.254.x.x)?",
          en: "Does the printed IP differ from Windows (or show 169.254.x.x)?",
        },
        yesLabel: { ro: "Da, IP-ul s-a schimbat", en: "Yes, IP changed" },
        noLabel: { ro: "Nu, IP-ul este identic", en: "No, IP matches" },
        yesNextStepId: "step-2-update-port",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-update-port",
        title: {
          ro: "Testează noul IP și actualizează portul imprimantei în PowerShell",
          en: "Test the new IP & inspect Windows printer ports",
        },
        instruction: {
          ro: "Testează portul 9100 pe noul IP (ex. `192.168.10.51`). Tehnicienii IT pot crea/re-aloca portul TCP/IP direct din PowerShell și fixa rezervarea DHCP.",
          en: "Test TCP port 9100 on the new IP (e.g., `192.168.10.51`). IT can update the Windows TCP/IP port and bind a DHCP reservation.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Verifică porturile TCP/IP existente și testează conexiunea", en: "List existing TCP/IP printer ports and test 9100" },
          code: `Get-PrinterPort | Where-Object { $_.PrinterHostAddress } | Format-Table Name, PrinterHostAddress\nTest-NetConnection -ComputerName 192.168.10.51 -Port 9100`,
        },
        question: {
          ro: "Imprimanta răspunde pe noul IP și tipărește acum?",
          en: "Does the printer respond on the new IP and print now?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, necesită rezervare DHCP IT", en: "No, needs IT DHCP reservation" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved("Portul IP al imprimantei a fost actualizat cu succes.", "Printer TCP/IP port updated successfully."),
      terminalEscalate(
        "Escalează către IT pentru setarea unei rezervări DHCP permanente pe adresa MAC a imprimantei.",
        "Escalate to IT to configure a permanent DHCP reservation for the printer's MAC address."
      ),
    ],
  },

  // DATECS #2: USB/LAN/Serial port reassignment & baud-rate checks
  {
    category: "DATECS_PRINTERS",
    slug: "datecs-port-reassignment-baud-rate",
    titleRo: "Datecs Fiscal — Realocare Port USB / LAN / Serial & Verificare Baud Rate",
    titleEn: "Datecs Fiscal — USB / LAN / Serial Port Reassignment & Baud Rate Check",
    summaryRo:
      "Fixarea numărului de port COM în Windows Device Manager (FTDI/CP210x), verificarea conectării LAN TCP (port 4999) și a vitezei Baud Rate (115200 / 9600).",
    summaryEn:
      "Pin Windows COM port numbers in Device Manager (FTDI/CP210x), verify LAN TCP port 4999, and align Baud Rate (115200 / 9600).",
    deflectionCount: 19,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Stabilește interfața Datecs: USB/Serial (COM) sau Rețea LAN (TCP 4999)",
          en: "Identify Datecs interface: USB/Serial (COM) vs. LAN (TCP 4999)",
        },
        instruction: {
          ro: "Modelele Datecs FP700 / FP800 / WP500 pot comunica fie prin USB/RS-232 (port COM), fie prin Ethernet LAN (port implicit TCP `4999`). Verifică ce cablu este conectat.",
          en: "Datecs FP700 / FP800 / WP500 models connect via USB/RS-232 (COM port) or Ethernet LAN (default TCP port `4999`). Verify the active connection.",
        },
        question: {
          ro: "Imprimanta Datecs este conectată prin rețea LAN (Ethernet) sau prin USB/Serial?",
          en: "Is the Datecs unit connected via LAN (Ethernet) or USB/Serial?",
        },
        yesLabel: { ro: "Rețea LAN (Ethernet)", en: "Ethernet LAN" },
        noLabel: { ro: "USB / Serial (COM)", en: "USB / Serial (COM)" },
        yesNextStepId: "step-2-lan",
        noNextStepId: "step-2-baud",
      },
      {
        id: "step-2-lan",
        title: {
          ro: "Testează conectivitatea TCP către portul 4999 al imprimantei Datecs",
          en: "Test TCP port 4999 reachability to the Datecs LAN IP",
        },
        instruction: {
          ro: "Rulează comanda PowerShell folosind IP-ul dispozitivului Datecs (ex. `10.10.40.75`).",
          en: "Run the PowerShell test using the Datecs unit's LAN IP (e.g., `10.10.40.75`).",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Testează portul TCP 4999 pentru Datecs LAN", en: "Test Datecs LAN TCP port 4999" },
          code: `Test-NetConnection -ComputerName 10.10.40.75 -Port 4999`,
        },
        question: {
          ro: "Test-NetConnection returnează TcpTestSucceeded : True și DUDE se conectează?",
          en: "Did TcpTestSucceeded return True and did DUDE connect?",
        },
        yesLabel: { ro: "Da, conectat LAN", en: "Yes, LAN connected" },
        noLabel: { ro: "Nu, IP/port inaccesibil", en: "No, IP/port unreachable" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-baud",
        title: {
          ro: "Verifică portul COM și viteza Baud Rate (115200 bps) în Windows",
          en: "Verify COM port number & Baud Rate (115200 bps) in Windows",
        },
        instruction: {
          ro: "Inspectează porturile COM și setările seriale curente. Pe FP700/FP800/DP150/WP500 viteza standard este `115200,8,N,1` (pe RS-232 vechi `9600`).",
          en: "Inspect active COM ports and serial parameters. Standard for FP700/FP800/DP150/WP500 is `115200,8,N,1` (legacy RS-232 uses `9600`).",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Afișează porturile COM și parametrii seriali (mode)", en: "List COM ports and serial baud settings" },
          code: `Get-PnpDevice -Class Ports -Status OK | Format-Table FriendlyName, InstanceId -AutoSize\nmode COM4`,
        },
        question: {
          ro: "După alinierea portului COM și a Baud Rate-ului (115200) în DUDE, comunicarea funcționează?",
          en: "Is communication working after aligning the COM port and 115200 baud rate in DUDE?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, necesită reconfigurare IT", en: "No, needs IT reconfiguration" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved("Portul Datecs și parametrii Baud Rate sunt sincronizați.", "Datecs port and Baud Rate parameters are aligned."),
      terminalEscalate(
        "Escalează către Field Support pentru fixarea portului COM în Device Manager -> Advanced sau configurare IP static.",
        "Escalate to Field Support to pin the COM port in Device Manager -> Advanced or configure a static LAN IP."
      ),
    ],
  },

  // DATECS #3: Fiscal receipt / Z-report / ANAF transmission & clock sync
  {
    category: "DATECS_PRINTERS",
    slug: "datecs-zreport-anaf-clock-sync",
    titleRo: "Datecs Fiscal — Eroare Bon Fiscal / Raport Z / Transmisie ANAF & Sincronizare Ceas",
    titleEn: "Datecs Fiscal — Receipt / Z-Report / ANAF Transmission & Clock Sync",
    summaryRo:
      "Remedierea blocărilor de tip '24h Z-Report Required', erorilor de conexiune server ANAF/GPRS și diferențelor de oră vară/iarnă.",
    summaryEn:
      "Resolve '24h Z-Report Required' locks, ANAF/GPRS transmission failures, and fiscal clock daylight-saving mismatches.",
    deflectionCount: 22,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Verifică mesajul de pe display-ul Datecs (Raport Z 24h vs. Eroare ANAF/Ceas)",
          en: "Check Datecs error message (24h Z-Report vs. ANAF/Clock)",
        },
        instruction: {
          ro: "Legislația fiscală blochează emiterea bonurilor noi dacă au trecut peste 24 ore de la primul bon fără Raport Z, sau dacă ceasul casei diferă semnificativ de ora PC-ului / ANAF.",
          en: "Fiscal firmware blocks new receipts if 24 hours have passed since the first receipt without a Z-Report, or if the internal fiscal clock drifts significantly.",
        },
        safetyNote: {
          ro: "IMPORTANT: Înainte de emiterea unui Raport Z, asigură-te că nu există niciun bon deschis în ERP și obține confirmarea șefului de tură / contabilității.",
          en: "IMPORTANT: Before issuing a Z-Report, ensure no open receipt is pending in ERP and confirm with the shift supervisor/accounting.",
        },
        question: {
          ro: "Eroarea indică „Raport Z necesar / 24h depășite”?",
          en: "Does the error indicate 'Z-Report required / 24h exceeded'?",
        },
        yesLabel: { ro: "Da, Raport Z 24h", en: "Yes, 24h Z-Report" },
        noLabel: { ro: "Nu, eroare ceas / ANAF", en: "No, clock / ANAF error" },
        yesNextStepId: "step-2-zreport",
        noNextStepId: "step-2-clock",
      },
      {
        id: "step-2-zreport",
        title: {
          ro: "Închide bonul deschis (dacă există) și emite Raportul Z zilnic",
          en: "Close any open receipt & emit the daily Z-Report",
        },
        instruction: {
          ro: "După emiterea Raportului Z și verificarea încasărilor, reîncearcă tipărirea unui bon fiscal/nefiscal din aplicația POS.",
          en: "After issuing the Z-Report and reconciling totals, retry printing a receipt from the POS application.",
        },
        question: {
          ro: "Blocajul fiscal s-a ridicat și bonurile se tipăresc normal?",
          en: "Did the fiscal lock clear and do receipts print normally?",
        },
        yesLabel: { ro: "Da, funcționează", en: "Yes, working" },
        noLabel: { ro: "Nu, persistă eroarea", en: "No, error persists" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-clock",
        title: {
          ro: "Sincronizează ora Windows & verifică conectivitatea către serverele ANAF",
          en: "Sync Windows time & test ANAF server reachability",
        },
        instruction: {
          ro: "Sincronizează ora pe stația casieriei și verifică accesul extern către ANAF. Reține că modificarea ceasului fiscal pe Datecs se poate face doar după Raport Z (în limitele legale).",
          en: "Resync the POS workstation clock and verify ANAF reachability. Note that adjusting the Datecs fiscal clock is only allowed right after a Z-Report.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Sincronizare oră Windows & test ANAF", en: "Resync Windows clock & test ANAF" },
          code: `w32tm /resync /force\nTest-NetConnection -ComputerName api.anaf.ro -Port 443`,
        },
        question: {
          ro: "Transmisia ANAF și sincronizarea funcționează acum?",
          en: "Are ANAF transmission and clock sync working now?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, necesită service fiscal / IT", en: "No, needs IT / fiscal service" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved("Imprimanta fiscală Datecs este sincronizată și operațională.", "Datecs fiscal unit is synced and operational."),
      terminalEscalate(
        "Escalează prioritar către Field Support pentru export XML ANAF (A4200) sau intervenție service fiscal autorizat Datecs.",
        "Escalate with high priority to Field Support for ANAF XML export or authorized Datecs fiscal service."
      ),
    ],
  },

  // DATECS #4: Paper roll loading, thermal head cleaning & cutter jam
  {
    category: "DATECS_PRINTERS",
    slug: "datecs-paper-head-cutter-jam",
    titleRo: "Datecs Fiscal & Termic — Montare Rolă, Curățare Cap Termic & Blocaj Cutter",
    titleEn: "Datecs Fiscal & Thermal — Paper Roll Loading, Thermal Head Cleaning & Cutter Jam",
    summaryRo:
      "Remedierea bonurilor albe (rolă inversată), tipăririi șterse și deblocării cuțitului automat (auto-cutter) pe Datecs FP700/FP800.",
    summaryEn:
      "Fix blank receipts (inverted thermal roll), faded printouts, and jammed auto-cutters on Datecs FP700/FP800.",
    deflectionCount: 25,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Verifică orientarea rolei termice (test zgâriere ușoară cu unghia)",
          en: "Verify thermal paper orientation (light scratch test)",
        },
        instruction: {
          ro: "Dacă imprimanta tipărește bonuri complet albe, rola de hârtie termică este montată invers. Fă o urmă fină cu unghia pe hârtie — partea care se înnegrește trebuie să atingă capul termic.",
          en: "Blank receipts mean the thermal roll is loaded upside down. Lightly scratch the paper — the side that turns dark must face the thermal printhead.",
        },
        question: {
          ro: "Problema era rola inversată, sau capacul este blocat din cauza cuțitului (cutter jam)?",
          en: "Was it an inverted roll, or is the cover jammed by the auto-cutter?",
        },
        yesLabel: { ro: "Rolă inversată / tipărire ștearsă", en: "Inverted roll / faded print" },
        noLabel: { ro: "Capac blocat (Cutter Jam)", en: "Cover jammed (Cutter Jam)" },
        yesNextStepId: "step-2-head",
        noNextStepId: "step-2-cutter",
      },
      {
        id: "step-2-cutter",
        title: {
          ro: "Deblocare sigură Auto-Cutter (fără a forța capacul!)",
          en: "Safe Auto-Cutter Jam Release (do NOT force the lid!)",
        },
        instruction: {
          ro: "1. Oprește și repornește imprimanta Datecs (de obicei lama cutter-ului se retrage automat la boot).\n2. Dacă rămâne blocată, scoate capacul mic frontal al cutter-ului și rotește ușor rotița de reset a lamei până se retrage, apoi deschide capacul rolei.",
          en: "1. Power-cycle the Datecs printer (the cutter blade usually auto-retracts on boot).\n2. If still locked, remove the small front cutter cover and gently turn the manual gear wheel until the blade retracts.",
        },
        safetyNote: {
          ro: "Nu folosi șurubelnițe metalice pe capul termic sau pe lama cutter-ului — deteriorează ireversibil mecanismul!",
          en: "Never pry with metal screwdrivers on the thermal head or cutter blade!",
        },
        question: {
          ro: "Capacul s-a deschis și cutter-ul taie normal acum?",
          en: "Did the cover open and is the cutter operating normally now?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, cutter blocat mecanic", en: "No, mechanical cutter jam" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-head",
        title: {
          ro: "Curățare cap termic cu alcool izopropilic (99%) și test Feed",
          en: "Clean thermal printhead with isopropyl alcohol & run Feed test",
        },
        instruction: {
          ro: "Oprește imprimanta, așteaptă 1 minut să se răcească capul termic, șterge linia neagră a capului termic cu un bețișor cu alcool izopropilic, așteaptă 30s să se usuce, montează rola corect și apasă butonul **FEED**.",
          en: "Power off, wait 1 minute for the printhead to cool, wipe the thermal element with an isopropyl alcohol swab, let dry 30s, reload paper, and press **FEED**.",
        },
        question: {
          ro: "Tipărirea este clară și lizibilă acum?",
          en: "Is the printout crisp and legible now?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, linii lipsă pe capul termic", en: "No, dead lines on printhead" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved("Imprimanta Datecs tipărește clar și taie normal.", "Datecs printer is printing cleanly and cutting normally."),
      terminalEscalate(
        "Escalează către Field Support pentru înlocuirea mecanismului cutter / capului termic și punerea în funcțiune a unității de rezervă.",
        "Escalate to Field Support for cutter/printhead service and swap with a spare fiscal unit."
      ),
    ],
  },
];
