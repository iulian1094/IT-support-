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
  title: { ro: "Escaladare către IT", en: "Escalate to IT Support" },
  instruction: { ro, en },
  isTerminal: true,
  outcome: "ESCALATE",
});

export const ENDPOINT_PHASE3_PLAYBOOKS: PlaybookSeedInput[] = [
  // LAPTOPS #2: Battery / charging issues
  {
    category: "LAPTOPS",
    slug: "laptops-battery-charging",
    titleRo: "Laptopuri — Probleme Încărcare & Sănătate Baterie (Plugged in, Not Charging)",
    titleEn: "Laptops — Battery & Charging Issues (Plugged In, Not Charging)",
    summaryRo:
      "Diagnostic pentru laptopuri ThinkPad / Dell Latitude care nu se încarcă, afișează 'Plugged in, not charging' sau se descarcă rapid.",
    summaryEn:
      "Troubleshooting for ThinkPad / Dell Latitude laptops showing 'Plugged in, not charging', slow charging, or rapid battery drain.",
    deflectionCount: 14,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Verifică încărcătorul USB-C/AC, priza și LED-ul de încărcare",
          en: "Inspect USB-C/AC adapter wattage, outlet & charge LED",
        },
        instruction: {
          ro: "Confirmă că folosești un încărcător original de minimum 65W introdus în portul USB-C marcat cu simbol de alimentare. Testează o altă priză verificată.",
          en: "Verify you are using an original 65W+ adapter plugged into the laptop's primary power-delivery USB-C port. Test a known-good wall socket.",
        },
        safetyNote: {
          ro: "Dacă bateria este umflată (capacul inferior sau touchpad-ul este bombat), oprește imediat laptopul și escalează ca urgență hardware!",
          en: "If the battery is swollen (bulging trackpad or chassis), power off immediately and escalate as a hardware safety incident!",
        },
        question: {
          ro: "LED-ul de alimentare de lângă portul USB-C se aprinde?",
          en: "Does the charging LED next to the power port illuminate?",
        },
        yesLabel: { ro: "Da, LED aprins", en: "Yes, LED is lit" },
        noLabel: { ro: "Nu, niciun LED", en: "No LED at all" },
        yesNextStepId: "step-2-report",
        noNextStepId: "step-2-reset",
      },
      {
        id: "step-2-reset",
        title: {
          ro: "Resetare EC (Embedded Controller) / pinhole reset",
          en: "Perform Embedded Controller (EC) power reset",
        },
        instruction: {
          ro: "Deconectează încărcătorul, oprește complet laptopul, apoi ține apăsat butonul Power timp de 20 de secunde (pe ThinkPad poți folosi și orificiul de reset de pe spate). Reconectează alimentatorul și pornește laptopul.",
          en: "Unplug the charger, shut down completely, and hold the Power button for 20 seconds (or use the bottom ThinkPad emergency reset pinhole). Reconnect AC power and boot.",
        },
        question: {
          ro: "Laptopul a început să se încarce după resetarea EC?",
          en: "Did charging resume after the EC reset?",
        },
        yesLabel: { ro: "Da, se încarcă", en: "Yes, charging now" },
        noLabel: { ro: "Nu, tot nu primește curent", en: "No, still no charge" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-report",
        title: {
          ro: "Generează raportul de sănătate a bateriei Windows & verifică pragul Lenovo Vantage",
          en: "Generate Windows Battery Report & check charge threshold",
        },
        instruction: {
          ro: "Verifică în Lenovo Vantage / Dell Power Manager dacă nu este activat modul „Battery Charge Threshold” (ex. limitare la 80%). Rulează comanda de mai jos pentru a verifica capacitatea reală a bateriei.",
          en: "Check Lenovo Vantage / Dell Power Manager for an active 80% battery conservation threshold. Run the command below to generate a battery health report.",
        },
        command: {
          shell: "PowerShell",
          label: {
            ro: "Generează raportul Windows Battery Report",
            en: "Generate Windows Battery Health Report",
          },
          code: `powercfg /batteryreport /output "$env:USERPROFILE\\Desktop\\battery-report.html"\nStart-Process "$env:USERPROFILE\\Desktop\\battery-report.html"`,
        },
        question: {
          ro: "Capacitatea Full Charge este peste 60% din Design Capacity și încărcarea funcționează normal?",
          en: "Is Full Charge Capacity above 60% of Design Capacity and charging working?",
        },
        yesLabel: { ro: "Da, baterie OK", en: "Yes, battery healthy" },
        noLabel: { ro: "Nu, baterie degradată / defectă", en: "No, battery degraded/faulty" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved(
        "Încărcarea laptopului funcționează normal. Apasă „Problema a fost rezolvată”.",
        "Laptop charging is restored. Click 'Issue Resolved' below."
      ),
      terminalEscalate(
        "Este necesară testarea cu un încărcător de rezervă sau înlocuirea bateriei de către Field Support.",
        "Field Support needs to test with a spare charger or replace the battery pack."
      ),
    ],
  },

  // LAPTOPS #3: Slow boot / high CPU
  {
    category: "LAPTOPS",
    slug: "laptops-slow-boot-high-cpu",
    titleRo: "Laptopuri — Pornire Lentă & Utilizare CPU/RAM 100%",
    titleEn: "Laptops — Slow Boot & High CPU / Memory Utilization",
    summaryRo:
      "Identificarea proceselor consumatoare de CPU/disc, dezactivarea aplicațiilor inutile la Startup și verificarea uptime-ului Fast Startup.",
    summaryEn:
      "Identify runaway CPU/disk processes, disable heavy Startup apps, and perform a clean full reboot bypassing Windows Fast Startup.",
    deflectionCount: 19,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Verifică uptime-ul real și procesele top CPU / RAM în PowerShell",
          en: "Check real system uptime & top CPU/RAM processes",
        },
        instruction: {
          ro: "Windows „Shut down” folosește Fast Startup și NU golește kernel-ul. Rulează comanda de mai jos pentru a vedea top 8 procese și uptime-ul real.",
          en: "Windows 'Shut down' uses Fast Startup and does not reset the kernel. Run the command below to inspect top 8 processes and actual uptime.",
        },
        command: {
          shell: "PowerShell",
          label: {
            ro: "Afișează uptime și top procese CPU/Memorie",
            en: "Display system uptime and top CPU/Memory processes",
          },
          code: `(Get-Date) - (Get-CimInstance Win32_OperatingSystem).LastBootUpTime\nGet-Process | Sort-Object CPU -Descending | Select-Object -First 8 Name, Id, CPU, @{N="RAM_MB";E={[math]::Round($_.WorkingSet64/1MB,1)}} | Format-Table -AutoSize`,
        },
        question: {
          ro: "Uptime-ul depășește 5 zile sau un proces (ex. browser / Teams / ERP) blochează resursele?",
          en: "Is uptime over 5 days or is a single process consuming excessive CPU/RAM?",
        },
        yesLabel: { ro: "Da, necesită restart curat", en: "Yes, needs clean restart" },
        noLabel: { ro: "Nu, CPU/RAM normal dar lent", en: "No, still sluggish" },
        yesNextStepId: "step-2-reboot",
        noNextStepId: "step-2-disk",
      },
      {
        id: "step-2-reboot",
        title: {
          ro: "Efectuează un Restart complet (nu Shut Down) și dezactivează aplicațiile grele din Startup",
          en: "Perform a full Restart & disable unnecessary Startup apps",
        },
        instruction: {
          ro: "Salvează documentele deschise, apasă Start -> **Restart** (sau rulează `shutdown /r /t 0`), apoi verifică în Task Manager -> Startup Apps să fie dezactivate aplicațiile neesențiale.",
          en: "Save open work, click Start -> **Restart** (or run `shutdown /r /t 0`), then disable non-essential apps in Task Manager -> Startup Apps.",
        },
        question: {
          ro: "Laptopul răspunde rapid după restartul complet?",
          en: "Is the laptop responsive after the clean restart?",
        },
        yesLabel: { ro: "Da, funcționează rapid", en: "Yes, fast again" },
        noLabel: { ro: "Nu, tot foarte lent", en: "No, still very slow" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-2-disk",
      },
      {
        id: "step-2-disk",
        title: {
          ro: "Verifică spațiul liber pe C: și starea SSD-ului",
          en: "Check free space on C: drive & SSD health",
        },
        instruction: {
          ro: "Un SSD cu mai puțin de 10% spațiu liber scade drastic performanța Windows. Verifică spațiul liber și starea discului.",
          en: "An SSD with less than 10% free space severely degrades Windows performance. Inspect free space and disk health.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Verifică spațiul liber C: și sănătatea SSD", en: "Check C: free space and SSD health" },
          code: `Get-Volume -DriveLetter C | Select-Object DriveLetter, @{N="FreeGB";E={[math]::Round($_.SizeRemaining/1GB,2)}}, @{N="TotalGB";E={[math]::Round($_.Size/1GB,2)}}\nGet-PhysicalDisk | Select-Object FriendlyName, MediaType, HealthStatus`,
        },
        question: {
          ro: "După eliberarea spațiului temporar (Disk Cleanup), performanța a revenit?",
          en: "Did freeing temporary space restore normal performance?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, necesită verificare IT", en: "No, needs IT inspection" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved(
        "Performanța laptopului a fost restabilită.",
        "Laptop performance has been restored."
      ),
      terminalEscalate(
        "Escalează către Field Support pentru diagnostic SSD/RAM, scanare malware sau upgrade memorie.",
        "Escalate to Field Support for SSD/RAM diagnostics, thermal check, or memory upgrade."
      ),
    ],
  },

  // LAPTOPS #4: Screen flicker & external monitor detection
  {
    category: "LAPTOPS",
    slug: "laptops-screen-flicker-monitor",
    titleRo: "Laptopuri — Pâlpâire Ecran & Detectare Monitor Extern (HDMI / DisplayPort)",
    titleEn: "Laptops — Screen Flicker & External Monitor Detection (HDMI / DisplayPort)",
    summaryRo:
      "Remedierea pâlpâirii afișajului, resetarea driverului GPU și forțarea detectării monitoarelor externe pe birourile Marelvi.",
    summaryEn:
      "Fix display flickering, reset Windows graphics drivers, and resolve undetected HDMI/DisplayPort external monitors.",
    deflectionCount: 12,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Testează proiecția Windows (Win + P) și resetarea GPU (Win + Ctrl + Shift + B)",
          en: "Check Windows Projection (Win + P) & GPU driver reset",
        },
        instruction: {
          ro: "Apasă `Win + P` și selectează **Extend** (Extindere). Apoi apasă `Win + Ctrl + Shift + B` pentru a reinițializa driverul grafic Intel/AMD.",
          en: "Press `Win + P` and select **Extend**. Then press `Win + Ctrl + Shift + B` to reinitialize the Intel/AMD graphics driver.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Listează monitoarele detectate și driverul video", en: "List detected displays and video driver status" },
          code: `Get-CimInstance -Namespace root\\wmi -ClassName WmiMonitorBasicDisplayParams | Select-Object InstanceName, Active\nGet-PnpDevice -Class Display | Format-Table FriendlyName, Status`,
        },
        question: {
          ro: "Monitorul extern a fost detectat și imaginea este stabilă (fără pâlpâire)?",
          en: "Is the external monitor detected and flicker-free?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, tot nu detectează / pâlpâie", en: "No, still not detected / flickering" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-2-cable",
      },
      {
        id: "step-2-cable",
        title: {
          ro: "Verifică rata de refresh (60Hz) și testează cablul HDMI direct în laptop",
          en: "Check refresh rate (60Hz) & bypass dock with direct HDMI",
        },
        instruction: {
          ro: "1. În Settings -> System -> Display -> Advanced Display, setează rata de refresh la **60 Hz**.\n2. Conectează monitorul direct în portul HDMI al laptopului (ocolind stația de andocare) pentru a izola un cablu/dock defect.",
          en: "1. In Settings -> System -> Display -> Advanced Display, set refresh rate to **60 Hz**.\n2. Plug the monitor directly into the laptop HDMI port (bypassing any dock) to isolate cable/dock faults.",
        },
        question: {
          ro: "Monitorul funcționează stabil conectat direct la 60 Hz?",
          en: "Does the monitor work stably when connected directly at 60 Hz?",
        },
        yesLabel: { ro: "Da, funcționează", en: "Yes, works now" },
        noLabel: { ro: "Nu, persistă defectul", en: "No, issue persists" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved(
        "Afișajul și monitorul extern funcționează corect.",
        "Display and external monitor are working properly."
      ),
      terminalEscalate(
        "Escalează către Field Support pentru înlocuire cablu video, update driver GPU sau verificare panou LCD.",
        "Escalate to Field Support for video cable swap, GPU driver update, or LCD panel inspection."
      ),
    ],
  },

  // PCS #2: Windows update boot loops
  {
    category: "PCS",
    slug: "pcs-windows-update-boot-loop",
    titleRo: "PC-uri (Desktop) — Buclă Repornire după Windows Update (Boot Loop)",
    titleEn: "PCs (Desktops) — Windows Update Boot Loop Recovery",
    summaryRo:
      "Recuperarea stațiilor desktop blocate în 'Undoing changes' sau Automatic Repair după instalarea actualizărilor Windows.",
    summaryEn:
      "Recover desktop workstations stuck in 'Undoing changes' or Automatic Repair loops following Windows Updates.",
    deflectionCount: 8,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Accesează Windows Recovery Environment (WinRE) și dezinstalează ultimul Quality Update",
          en: "Enter WinRE & uninstall latest Windows Quality Update",
        },
        instruction: {
          ro: "Din ecranul **Automatic Repair** -> **Advanced options** -> **Troubleshoot** -> **Advanced options** -> **Uninstall Updates** -> **Uninstall latest quality update**.",
          en: "From **Automatic Repair** -> **Advanced options** -> **Troubleshoot** -> **Advanced options** -> **Uninstall Updates** -> **Uninstall latest quality update**.",
        },
        safetyNote: {
          ro: "NU selecta 'Reset this PC -> Remove everything' — vei șterge profilul și aplicațiile ERP/Datecs configurate local!",
          en: "NEVER select 'Reset this PC -> Remove everything' — this wipes local ERP/Datecs configurations and user files!",
        },
        question: {
          ro: "Windows a pornit normal după dezinstalarea ultimului Quality Update?",
          en: "Did Windows boot normally after uninstalling the latest Quality Update?",
        },
        yesLabel: { ro: "Da, Windows a pornit", en: "Yes, Windows booted" },
        noLabel: { ro: "Nu, tot în boot loop", en: "No, still looping" },
        yesNextStepId: "step-2-sfc",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-sfc",
        title: {
          ro: "Verifică integritatea fișierelor de sistem (DISM / SFC)",
          en: "Repair system file integrity (DISM / SFC)",
        },
        instruction: {
          ro: "Rulează comanda de mai jos în Command Prompt (Administrator) pentru a repara componentele Windows Update corupte.",
          en: "Run the following in an Administrator Command Prompt to repair corrupted Windows servicing files.",
        },
        command: {
          shell: "CMD",
          label: { ro: "Verificare și reparare integritate Windows", en: "Repair Windows image and system files" },
          code: `DISM /Online /Cleanup-Image /RestoreHealth\nsfc /scannow`,
        },
        question: {
          ro: "Comenzile s-au finalizat fără erori critice și PC-ul este stabil?",
          en: "Did the checks complete cleanly and is the PC stable?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, apar erori disc/sistem", en: "No, errors remain" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved(
        "Stația desktop a ieșit din bucla Windows Update și este operațională.",
        "Desktop workstation recovered from the Windows Update boot loop."
      ),
      terminalEscalate(
        "Este necesară intervenția Field Support cu stick de recuperare WinPE / verificare SSD.",
        "Field Support intervention with WinPE recovery media / SSD health check is required."
      ),
    ],
  },

  // PCS #3: USB / peripheral dropouts
  {
    category: "PCS",
    slug: "pcs-usb-peripheral-dropouts",
    titleRo: "PC-uri (Desktop) — Deconectări Porturi USB & Scannere Coduri de Bare",
    titleEn: "PCs (Desktops) — USB Port & Barcode Scanner Dropouts",
    summaryRo:
      "Diagnostic pentru tastaturi, mouse-uri, scannere Zebra DS2208 sau adaptoare seriale USB care se deconectează intermitent.",
    summaryEn:
      "Troubleshoot keyboards, mice, Zebra DS2208 barcode scanners, or USB-to-serial devices disconnecting intermittently.",
    deflectionCount: 13,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Mută dispozitivul din panoul frontal/hub USB direct pe placa de bază (spate)",
          en: "Move peripheral from front panel/hub to rear motherboard USB",
        },
        instruction: {
          ro: "Porturile USB frontale și hub-urile nealimentate pierd frecvent tensiunea pe scannerele de depozit. Conectează dispozitivul direct într-un port USB din spatele unității.",
          en: "Front-panel USB ports and unpowered hubs frequently drop voltage on warehouse scanners. Plug the device directly into a rear motherboard USB port.",
        },
        question: {
          ro: "Dispozitivul funcționează stabil în portul USB din spate?",
          en: "Does the peripheral stay connected in the rear USB port?",
        },
        yesLabel: { ro: "Da, funcționează stabil", en: "Yes, stable now" },
        noLabel: { ro: "Nu, tot se deconectează", en: "No, still dropping" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-2-usb-power",
      },
      {
        id: "step-2-usb-power",
        title: {
          ro: "Verifică erorile USB în PowerShell și dezactivează USB Selective Suspend",
          en: "Inspect errored USB devices & disable USB Selective Suspend",
        },
        instruction: {
          ro: "Rulează comanda PowerShell pentru a verifica dispozitivele USB aflate în eroare și dezactivează economisirea energiei pe USB din Power Options.",
          en: "Run the PowerShell snippet to list errored USB devices and disable USB Selective Suspend in the active Windows power plan.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Verifică dispozitive USB în eroare și dezactivează Selective Suspend", en: "List errored USB devices & disable USB suspend" },
          code: `Get-PnpDevice -Class USB -Status Error | Format-Table FriendlyName, Status\npowercfg /SETACVALUEINDEX SCHEME_CURRENT 2a737441-1930-4402-8d77-b2bebba308a3 48e6b7a6-50f5-4782-a5d4-53bb8f07e226 0\npowercfg /SETACTIVE SCHEME_CURRENT`,
        },
        question: {
          ro: "Deconectările USB au dispărut?",
          en: "Have the USB dropouts stopped?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, hardware/cablu defect", en: "No, faulty hardware/cable" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved(
        "Perifericele USB funcționează fără întreruperi.",
        "USB peripherals are operating reliably."
      ),
      terminalEscalate(
        "Escalează către Field Support pentru înlocuire cablu scanner / controller USB.",
        "Escalate to Field Support for scanner cable or USB controller replacement."
      ),
    ],
  },

  // PCS #4: ERP / Office crashes
  {
    category: "PCS",
    slug: "pcs-erp-office-crashes",
    titleRo: "PC-uri (Desktop) — Blocări & Crash Aplicație ERP / Microsoft Office",
    titleEn: "PCs (Desktops) — ERP Client & Microsoft Office Crashes",
    summaryRo:
      "Remedierea blocărilor Excel/Outlook/Word (Safe Mode & Add-ins) și curățarea cache-ului clientului ERP fără pierdere de date.",
    summaryEn:
      "Fix crashing Excel/Outlook/Word via Safe Mode & Add-in checks and safely clear hung ERP client processes.",
    deflectionCount: 16,
    steps: [
      {
        id: "step-1",
        title: {
          ro: "Pornește Office în Safe Mode sau eliberează procesul blocat",
          en: "Launch Office in Safe Mode or clear hung processes",
        },
        instruction: {
          ro: "Dacă Excel/Outlook se închide imediat la deschidere, testează pornirea fără add-in-uri (`/safe`). Dacă procesul ERP rămâne blocat în fundal, verifică procesele active.",
          en: "If Excel/Outlook crashes on launch, test Safe Mode (`/safe`) without add-ins. For hung ERP clients, inspect active background processes.",
        },
        command: {
          shell: "CMD",
          label: { ro: "Deschide Excel / Outlook în Safe Mode", en: "Launch Excel / Outlook in Safe Mode" },
          code: `excel /safe\noutlook /safe`,
        },
        question: {
          ro: "Aplicația pornește fără crash în Safe Mode (problemă de Add-in)?",
          en: "Does the app run cleanly in Safe Mode (indicating a faulty Add-in)?",
        },
        yesLabel: { ro: "Da, merge în Safe Mode", en: "Yes, works in Safe Mode" },
        noLabel: { ro: "Nu, tot dă eroare", en: "No, still crashes" },
        yesNextStepId: "step-2-addons",
        noNextStepId: "step-2-eventlog",
      },
      {
        id: "step-2-addons",
        title: {
          ro: "Dezactivează COM Add-ins problematice din File -> Options -> Add-ins",
          en: "Disable faulty COM Add-ins under File -> Options -> Add-ins",
        },
        instruction: {
          ro: "În Excel/Outlook -> **File -> Options -> Add-ins -> Manage: COM Add-ins -> Go**, debifează add-in-urile neesențiale și repornește aplicația normal.",
          en: "In Excel/Outlook -> **File -> Options -> Add-ins -> Manage: COM Add-ins -> Go**, uncheck non-essential add-ins and relaunch normally.",
        },
        question: {
          ro: "Aplicația rulează stabil acum?",
          en: "Is the application running stably now?",
        },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, persistă eroarea", en: "No, error persists" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-2-eventlog",
      },
      {
        id: "step-2-eventlog",
        title: {
          ro: "Colectează codul de eroare Application Crash pentru IT",
          en: "Capture Application Crash Event ID 1000 for IT",
        },
        instruction: {
          ro: "Rulează comanda PowerShell de mai jos pentru a extrage ultimele 5 erori de crash din Windows Event Viewer (foarte utile tehnicianului IT).",
          en: "Run the PowerShell command below to extract the last 5 crash events from Windows Event Viewer.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Extrage ultimele erori de crash aplicații", en: "Fetch recent application crash events" },
          code: `Get-WinEvent -FilterHashtable @{LogName='Application'; Id=1000} -MaxEvents 5 -ErrorAction SilentlyContinue | Format-Table TimeCreated, Message -Wrap`,
        },
        question: {
          ro: "Ai reușit să repari prin Office Quick Repair sau necesită escaladare IT?",
          en: "Did Office Quick Repair resolve it, or does it need IT escalation?",
        },
        yesLabel: { ro: "Rezolvat cu Quick Repair", en: "Resolved via Quick Repair" },
        noLabel: { ro: "Necesită escaladare IT", en: "Escalate to IT" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      terminalResolved(
        "Aplicația ERP / Office funcționează normal.",
        "ERP / Office application is running stably."
      ),
      terminalEscalate(
        "Escalează către Field Support cu mesajul Event ID 1000 pentru reinstalare client ERP / Office Repair.",
        "Escalate to Field Support with Event ID 1000 output for ERP client reinstall or Office repair."
      ),
    ],
  },
];
