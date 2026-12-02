import type { PlaybookSeedInput } from "./playbooks/01-laptops";
import type { PlaybookStep } from "../../src/types/playbook";

const ok = (ro: string, en: string): PlaybookStep => ({
  id: "step-resolved",
  title: { ro: "Problemă rezolvată", en: "Issue Resolved" },
  instruction: { ro, en },
  isTerminal: true,
  outcome: "RESOLVED",
});

const esc = (ro: string, en: string): PlaybookStep => ({
  id: "step-escalate",
  title: { ro: "Escaladare către Infrastructură", en: "Escalate to Infrastructure" },
  instruction: { ro, en },
  isTerminal: true,
  outcome: "ESCALATE",
});

export const INFRA_PHASE3_PLAYBOOKS: PlaybookSeedInput[] = [
  // SERVERS #2: Disk space critical alerts
  {
    category: "SERVERS",
    slug: "servers-disk-space-critical",
    titleRo: "Servere — Alertă Critică Spațiu Disc (<5% Liber pe C: / D: SQL)",
    titleEn: "Servers — Critical Disk Space Alert (<5% Free on C: / D: SQL)",
    summaryRo:
      "Identificarea rapidă a fișierelor mari (log-uri IIS, fișiere .ldf SQL, backup-uri vechi) înainte ca serverul ERP să se blocheze.",
    summaryEn:
      "Rapidly locate large consumers (IIS logs, SQL .ldf transaction logs, stale backups) before the ERP server halts.",
    deflectionCount: 9,
    steps: [
      {
        id: "step-1",
        title: { ro: "Identifică volumul afectat și cele mai mari fișiere (>500 MB)", en: "Identify affected volume & largest files (>500 MB)" },
        instruction: {
          ro: "Rulează comanda PowerShell pe server pentru a vedea spațiul liber pe volume și top 10 fișiere de peste 500 MB.",
          en: "Run the PowerShell check on the server to list free disk space and the top 10 files exceeding 500 MB.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Verifică volumele și cele mai mari fișiere", en: "Inspect volumes and largest files" },
          code: `Get-PSDrive -PSProvider FileSystem | Select-Object Name, @{N="FreeGB";E={[math]::Round($_.Free/1GB,2)}}\nGet-ChildItem C:\\inetpub\\logs, D:\\SQLBackups -Recurse -ErrorAction SilentlyContinue | Sort-Object Length -Descending | Select-Object -First 10 FullName, @{N="SizeMB";E={[math]::Round($_.Length/1MB,1)}}`,
        },
        safetyNote: {
          ro: "NU șterge niciodată manual fișiere `.mdf` sau `.ldf` SQL Server! Trunchierea log-urilor se face doar prin SQL Transaction Log Backup.",
          en: "NEVER manually delete SQL Server `.mdf` or `.ldf` files! Truncate transaction logs strictly via SQL Log Backup.",
        },
        question: { ro: "Ai eliberat >15% spațiu prin arhivarea log-urilor vechi IIS/temp?", en: "Did archiving old IIS/temp logs free >15% space?" },
        yesLabel: { ro: "Da, spațiu eliberat", en: "Yes, space freed" },
        noLabel: { ro: "Nu, consumat de bazele SQL", en: "No, consumed by SQL DBs" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Spațiul pe disc a fost readus la un nivel sigur.", "Server disk space restored to a safe threshold."),
      esc("Escalează către Infrastructură pentru backup/shrink controlat SQL sau extindere volum virtual.", "Escalate to Infrastructure for controlled SQL log backup or volume expansion."),
    ],
  },

  // SERVERS #3: Active Directory account lockouts
  {
    category: "SERVERS",
    slug: "servers-ad-account-lockout",
    titleRo: "Servere — Cont Active Directory Blocat (Account Lockout Repetat)",
    titleEn: "Servers — Active Directory Account Lockout Troubleshooting",
    summaryRo:
      "Deblocarea conturilor AD blocate și identificarea dispozitivului sursă (Event ID 4740) care trimite parola veche.",
    summaryEn:
      "Unlock locked AD accounts and trace the source workstation/mobile device (Event ID 4740) sending stale credentials.",
    deflectionCount: 17,
    steps: [
      {
        id: "step-1",
        title: { ro: "Identifică sursa blocării contului (Caller Computer Name — Event ID 4740)", en: "Trace lockout source device (Event ID 4740 on Domain Controller)" },
        instruction: {
          ro: "Dacă un cont se blochează la fiecare 5–10 minute după deblocare, un telefon (Outlook/Wi-Fi), o sesiune RDP uitată sau Windows Credential Manager trimite parola veche.",
          en: "If an account re-locks every 5–10 minutes, a mobile mail client, disconnected RDP session, or Windows Credential Manager is retrying an old password.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Găsește sursa blocării AD & deblochează contul (DC Admin)", en: "Find AD lockout source & unlock account (DC Admin)" },
          code: `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4740} -MaxEvents 5 | Select-Object TimeCreated, @{N="User";E={$_.Properties[0].Value}}, @{N="Source";E={$_.Properties[1].Value}}\n# Unlock-ADAccount -Identity "elena.dumitru"`,
        },
        question: { ro: "Contul a fost deblocat și parola actualizată pe dispozitivul sursă?", en: "Was the account unlocked and the stale password updated on the source device?" },
        yesLabel: { ro: "Da, nu se mai blochează", en: "Yes, stays unlocked" },
        noLabel: { ro: "Nu, se blochează în continuare", en: "No, keeps locking" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Contul Active Directory este deblocat și stabil.", "Active Directory account unlocked and stable."),
      esc("Escalează către Infrastructură pentru audit complet al serviciilor/sesiunilor RDP care folosesc contul.", "Escalate to Infrastructure to audit services and disconnected RDP sessions using the account."),
    ],
  },

  // SERVERS #4: Print server service crash
  {
    category: "SERVERS",
    slug: "servers-print-server-crash",
    titleRo: "Servere — Cădere Serviciu Windows Print Server (Toate Imprimantele Partajate)",
    titleEn: "Servers — Windows Print Server Spooler Crash Recovery",
    summaryRo:
      "Repornirea serviciului Spooler pe serverul central de tipărire și izolarea driverelor Type-3/Type-4 care provoacă crash.",
    summaryEn:
      "Recover the central Windows Print Server spooler and isolate faulty print drivers causing repeated crashes.",
    deflectionCount: 8,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică starea Spooler pe Print Server și curăță job-urile corupte", en: "Check Print Server Spooler status & clear corrupted jobs" },
        instruction: {
          ro: "Un singur PDF corupt poate bloca serviciul `Spooler` pentru întregul sediu. Verifică starea serviciului și repornește-l după golirea cozii corupte.",
          en: "A single malformed PDF can crash `Spooler` for the entire office. Check the service state and restart it after purging corrupt spool files.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Inspectează Spooler și erorile PrintService recente", en: "Check Spooler service and recent PrintService errors" },
          code: `Get-Service -Name Spooler\nRestart-Service -Name Spooler -Force\nGet-WinEvent -LogName "Microsoft-Windows-PrintService/Operational" -MaxEvents 5 -ErrorAction SilentlyContinue`,
        },
        question: { ro: "Imprimantele partajate din rețea au revenit online?", en: "Are shared network printers back online?" },
        yesLabel: { ro: "Da, funcționează", en: "Yes, working" },
        noLabel: { ro: "Nu, serviciul cade repetat", en: "No, crashes repeatedly" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Serviciul Print Server a fost repornit cu succes.", "Print Server service recovered successfully."),
      esc("Escalează către Infrastructură pentru izolarea driverului defect în Print Management.", "Escalate to Infrastructure to isolate the crashing driver in Print Management."),
    ],
  },

  // DATA STORAGE #2: Backup verification failure
  {
    category: "DATA_STORAGE",
    slug: "storage-backup-verification-failure",
    titleRo: "Stocare Date (NAS) — Eroare Job Backup / Verificare Integritate (Hyper Backup)",
    titleEn: "Data Storage (NAS) — Backup Job & Integrity Verification Failure",
    summaryRo:
      "Diagnosticarea erorilor Hyper Backup / Veeam către NAS-ul Synology (destinație plină, lock fișiere sau credențiale expirate).",
    summaryEn:
      "Diagnose failed Synology Hyper Backup / Veeam jobs (full destination, locked snapshots, or expired credentials).",
    deflectionCount: 7,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică spațiul liber pe destinația de backup și log-ul ultimei rulări", en: "Check backup destination free space & latest job log" },
        instruction: {
          ro: "Inspectează spațiul pe volumele NAS (`df -h`) și confirmă că ținta offsite/USB este montată și are cel puțin 15% spațiu liber pentru retenție.",
          en: "Inspect NAS volume usage (`df -h`) and verify the backup target is mounted with at least 15% free space for rotation.",
        },
        command: {
          shell: "Bash",
          label: { ro: "Verifică spațiul volumelor și ultimul log Hyper Backup (SSH)", en: "Check volume space and recent backup logs (SSH)" },
          code: `df -h /volume1 /volumeUSB1 2>/dev/null\ntail -n 20 /var/log/synolog/synobackup.log 2>/dev/null || true`,
        },
        question: { ro: "Reluarea job-ului după eliberarea rotației/remontare a reușit cu status Success?", en: "Did rerunning the backup job succeed after freeing space/remounting?" },
        yesLabel: { ro: "Da, backup reușit", en: "Yes, backup succeeded" },
        noLabel: { ro: "Nu, eroare integritate / blocaj", en: "No, integrity error" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Backup-ul a fost verificat și finalizat cu succes.", "Backup verified and completed cleanly."),
      esc("Escalează către Infrastructură — verificarea integrității backup-ului este critică pentru continuitatea Marelvi.", "Escalate to Infrastructure — backup integrity is critical for business continuity."),
    ],
  },

  // DATA STORAGE #3: Shadow copy / file recovery workflow
  {
    category: "DATA_STORAGE",
    slug: "storage-shadow-copy-file-recovery",
    titleRo: "Stocare Date (NAS) — Recuperare Fișier Șters / Suprascris (Previous Versions / Snapshots)",
    titleEn: "Data Storage (NAS) — Deleted / Overwritten File Recovery (Snapshots)",
    summaryRo:
      "Restaurarea autonomă a fișierelor Excel/PDF șterse accidental folosind Windows Previous Versions și Synology Snapshot Replication.",
    summaryEn:
      "Self-service recovery of accidentally deleted or overwritten Excel/PDF files via Windows Previous Versions & Synology Snapshots.",
    deflectionCount: 16,
    steps: [
      {
        id: "step-1",
        title: { ro: "Folosește „Restore previous versions” pe folderul părinte din Windows Explorer", en: "Use 'Restore previous versions' on the parent folder in Explorer" },
        instruction: {
          ro: "1. Deschide folderul părinte de pe `\\\\nas-marelvi\\...` unde se afla fișierul.\n2. Click dreapta pe folder -> **Properties** -> tab-ul **Previous Versions**.\n3. Selectează snapshot-ul dinaintea ștergerii, apasă **Open** și copiază fișierul înapoi (fără a suprascrie întregul folder!).",
          en: "1. Navigate to the parent folder on `\\\\nas-marelvi\\...`.\n2. Right-click -> **Properties** -> **Previous Versions**.\n3. Open the snapshot from before deletion and copy out only the needed file (do NOT overwrite the entire folder!).",
        },
        safetyNote: {
          ro: "Folosește **Open -> Copy** pentru fișierul dorit, NU butonul Restore pe întregul folder (ar suprascrie munca colegilor din ultimele ore)!",
          en: "Always use **Open -> Copy** for the specific file — NEVER click Restore on a shared folder (it overwrites teammates' recent work)!",
        },
        question: { ro: "Ai recuperat versiunea corectă a fișierului din Previous Versions / #recycle?", en: "Did you recover the needed file from Previous Versions / #recycle?" },
        yesLabel: { ro: "Da, fișier recuperat", en: "Yes, file recovered" },
        noLabel: { ro: "Nu apare în snapshot-uri", en: "Not found in snapshots" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Fișierul a fost restaurat din snapshot fără pierderi.", "File successfully restored from snapshot."),
      esc("Escalează către Infrastructură cu calea exactă a fișierului și data aproximativă pentru restaurare din Hyper Backup offsite.", "Escalate to Infrastructure with the exact file path and date for Hyper Backup restore."),
    ],
  },

  // DATA STORAGE #4: iSCSI / NFS mount timeout
  {
    category: "DATA_STORAGE",
    slug: "storage-iscsi-nfs-mount-timeout",
    titleRo: "Stocare Date (NAS / SAN) — Timeout Montare iSCSI (3260) / NFS (2049)",
    titleEn: "Data Storage (NAS / SAN) — iSCSI (3260) / NFS (2049) Mount Timeout",
    summaryRo:
      "Diagnosticarea deconectărilor LUN iSCSI / share NFS pe serverele de virtualizare sau backup (porturi TCP, MTU Jumbo Frames, MPIO).",
    summaryEn:
      "Diagnose iSCSI LUN or NFS mount timeouts on hypervisors and backup hosts (TCP ports, Jumbo Frame MTU mismatch, MPIO).",
    deflectionCount: 5,
    steps: [
      {
        id: "step-1",
        title: { ro: "Testează porturile iSCSI (3260) / NFS (2049) și verifică MTU (Jumbo Frames)", en: "Test iSCSI (3260) / NFS (2049) ports & check MTU consistency" },
        instruction: {
          ro: "O nepotrivire MTU (ex. 9000 pe NAS și 1500 pe switch) permite ping mic dar blochează transferul iSCSI/NFS. Testează portul și sesiunile iSCSI.",
          en: "An MTU mismatch (e.g., 9000 on NAS vs. 1500 on switch) passes small pings but stalls iSCSI/NFS I/O. Test port reachability and iSCSI sessions.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Testează portul iSCSI 3260 și listează sesiunile active", en: "Test iSCSI port 3260 and list active sessions" },
          code: `Test-NetConnection -ComputerName 10.10.20.10 -Port 3260\nGet-IscsiSession -ErrorAction SilentlyContinue | Format-Table TargetNodeAddress, IsConnected, IsPersistent`,
        },
        question: { ro: "Sesiunea iSCSI/NFS s-a reconectat și LUN-ul este vizibil?", en: "Did the iSCSI/NFS session reconnect and is the LUN online?" },
        yesLabel: { ro: "Da, reconectat", en: "Yes, reconnected" },
        noLabel: { ro: "Nu, timeout persistent", en: "No, timeout persists" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Conexiunea iSCSI / NFS către stocare este stabilă.", "iSCSI / NFS storage connection is stable."),
      esc("Escalează către Infrastructură pentru verificarea switch-ului SAN, MPIO și log-urilor target NAS.", "Escalate to Infrastructure to inspect SAN switch MTU, MPIO, and NAS target logs."),
    ],
  },

  // VIDEO CAMERAS #2: NVR storage full / retention gap
  {
    category: "VIDEO_CAMERAS",
    slug: "cctv-nvr-storage-retention-gap",
    titleRo: "CCTV / NVR — Disc NVR Plin, Lipsă Înregistrări sau Eroare HDD",
    titleEn: "CCTV / NVR — NVR Storage Full, Retention Gap & HDD Fault",
    summaryRo:
      "Verificarea opțiunii Overwrite (suprascriere ciclică), sănătății discurilor WD Purple din NVR și retenției legale de 30 zile.",
    summaryEn:
      "Check cyclic Overwrite settings, WD Purple surveillance HDD health, and 30-day legal retention compliance on Hikvision NVRs.",
    deflectionCount: 10,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică starea HDD și opțiunea 'Enable Overwrite' în NVR -> Storage", en: "Check HDD status & 'Enable Overwrite' in NVR Storage settings" },
        instruction: {
          ro: "În interfața web Hikvision NVR (`http://10.10.50.10`) -> **Configuration -> Storage -> Storage Management**:\n1. Confirmă că toate HDD-urile au status **Normal** (nu Abnormal / Uninitialized).\n2. Confirmă că **Overwrite** este activat pentru a nu opri înregistrarea când discul ajunge la 100%.",
          en: "In Hikvision NVR web UI (`http://10.10.50.10`) -> **Configuration -> Storage -> Storage Management**:\n1. Confirm all HDDs show **Normal** (not Abnormal / Uninitialized).\n2. Confirm **Overwrite** is enabled so recording continues cyclically at 100%.",
        },
        safetyNote: {
          ro: "NU apăsa butonul **Init / Format** pe un disc NVR funcțional — șterge definitiv toate înregistrările ultimelor 30 de zile!",
          en: "NEVER click **Init / Format** on an active NVR drive — it permanently erases the 30-day archive!",
        },
        question: { ro: "Discurile sunt Normal și înregistrarea ciclică funcționează acum?", en: "Are HDDs Normal and is cyclic recording active now?" },
        yesLabel: { ro: "Da, înregistrează", en: "Yes, recording" },
        noLabel: { ro: "Nu, HDD Abnormal / lipsă retenție", en: "No, HDD Abnormal / gap" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Stocarea NVR și înregistrarea continuă au fost confirmate.", "NVR storage and continuous recording verified."),
      esc("Escalează către Infrastructură pentru înlocuirea HDD-ului WD Purple defect și ajustarea bitrate-ului H.265+.", "Escalate to Infrastructure to replace the faulty surveillance HDD and tune H.265+ bitrate."),
    ],
  },

  // VIDEO CAMERAS #3: Remote viewing / RTSP stream timeout
  {
    category: "VIDEO_CAMERAS",
    slug: "cctv-remote-viewing-rtsp-timeout",
    titleRo: "CCTV / NVR — Eroare Vizualizare Remote (iVMS-4200 / Hik-Connect) & Timeout RTSP",
    titleEn: "CCTV / NVR — Remote Viewing (iVMS-4200) & RTSP Stream Timeout",
    summaryRo:
      "Diagnosticarea fluxurilor live care se încarcă greu sau returnează 'Stream failed / Timeout' din birou sau prin VPN.",
    summaryEn:
      "Troubleshoot live camera views stalling or returning 'Stream failed / Timeout' from office workstations or over VPN.",
    deflectionCount: 11,
    steps: [
      {
        id: "step-1",
        title: { ro: "Testează conectivitatea către NVR (port 8000 / 554) și comută pe Sub-Stream", en: "Test NVR ports (8000 / 554) & switch view to Sub-Stream" },
        instruction: {
          ro: "Când vizualizezi 16–32 camere simultan prin VPN sau Wi-Fi, fluxul Main-Stream (4MP) saturează conexiunea. Comută în iVMS-4200 pe **Sub-Stream** și testează porturile NVR.",
          en: "Viewing 16–32 cameras on Main-Stream (4MP) over VPN/Wi-Fi saturates bandwidth. Switch iVMS-4200 to **Sub-Stream** and test NVR ports.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Testează porturile Hikvision NVR (8000 SDK & 554 RTSP)", en: "Test Hikvision NVR ports (8000 SDK & 554 RTSP)" },
          code: `Test-NetConnection -ComputerName 10.10.50.10 -Port 8000\nTest-NetConnection -ComputerName 10.10.50.10 -Port 554`,
        },
        question: { ro: "Fluxurile live se încarcă fluent pe Sub-Stream?", en: "Do live feeds load smoothly on Sub-Stream?" },
        yesLabel: { ro: "Da, funcționează fluent", en: "Yes, smooth now" },
        noLabel: { ro: "Nu, porturile 8000/554 sunt blocate", en: "No, ports 8000/554 blocked" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Vizualizarea remote CCTV este operațională.", "Remote CCTV viewing is operational."),
      esc("Escalează către Infrastructură pentru verificarea regulii VLAN 50 / VPN către NVR.", "Escalate to Infrastructure to verify VLAN 50 / VPN firewall rules to the NVR."),
    ],
  },

  // VIDEO CAMERAS #4: IR night-vision / focus fault
  {
    category: "VIDEO_CAMERAS",
    slug: "cctv-ir-night-vision-focus",
    titleRo: "CCTV — Imagine Încețoșată, Lipsă Vedere Noapte (IR / ColorVu) sau Reflexii",
    titleEn: "CCTV — Blurry Focus, Night-Vision (IR / ColorVu) Fault & Glare",
    summaryRo:
      "Remedierea imaginilor albe pe timp de noapte (reflexie IR în pânze de păianjen/condens), blocare filtru IR-Cut și recalibrare focus.",
    summaryEn:
      "Resolve washed-out night images (IR glare from cobwebs/condensation), stuck IR-Cut filters, and motorized focus drift.",
    deflectionCount: 9,
    steps: [
      {
        id: "step-1",
        title: { ro: "Identifică simptomul: imagine albă/lăptoasă noaptea vs. imagine mov/încețoșată", en: "Identify symptom: milky night glare vs. purple tint / blurry focus" },
        instruction: {
          ro: "• **Imagine albă noaptea:** pânze de păianjen, praf sau condens reflectă lumina IR înapoi în lentilă.\n• **Imagine mov/roz ziua:** filtrul mecanic IR-Cut s-a blocat.\n• **Imagine neclară:** necesită resetare Auto-Focus din interfața web a camerei.",
          en: "• **Milky white at night:** cobwebs, dust, or moisture reflecting IR back into the lens.\n• **Pink/purple daytime tint:** stuck mechanical IR-Cut filter.\n• **Blurry:** motorized lens needs Auto-Focus trigger in camera web UI.",
        },
        question: { ro: "Repornirea camerei (pentru deblocarea IR-Cut) sau comutarea Day/Night Auto a rezolvat imaginea?", en: "Did rebooting the camera (to cycle IR-Cut) or resetting Day/Night to Auto fix the image?" },
        yesLabel: { ro: "Da, imagine clară", en: "Yes, image clear" },
        noLabel: { ro: "Nu, necesită curățare fizică / înlocuire", en: "No, needs physical cleaning / swap" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Imaginea camerei CCTV este clară atât ziua cât și noaptea.", "CCTV camera image is clear day and night."),
      esc("Escalează către Infrastructură pentru curățare lentilă/dom la înălțime sau înlocuire cameră cu modul IR defect.", "Escalate to Infrastructure for physical lens cleaning or IR/ColorVu camera replacement."),
    ],
  },
];
