import type { PrismaClient } from "@prisma/client";

export async function seedKnowledgeBase(
  prisma: PrismaClient,
  users: { admin: { id: string }; tech: { id: string }; employee: { id: string } }
) {
  const articles = [
    {
      slug: "laptop-usbc-dock-wifi-stability",
      category: "LAPTOPS",
      titleRo: "Stabilizare Docking Station USB-C & Wi-Fi pe Lenovo ThinkPad / Dell Latitude",
      titleEn: "Stabilizing USB-C Docking Stations & Wi-Fi on Lenovo ThinkPad / Dell Latitude",
      summaryRo:
        "Procedură recomandată Marelvi IT pentru prevenirea deconectărilor monitoarelor din dock și optimizarea roaming-ului pe MARELVI-CORP.",
      summaryEn:
        "Marelvi IT standard procedure to eliminate USB-C dock display drops and stabilize MARELVI-CORP Wi-Fi roaming.",
      tags: ["laptop", "usb-c", "dock", "thinkpad", "wifi"],
      authorId: users.tech.id,
      viewCount: 42,
      contentRo: `## Simptome frecvente
Monitoarele conectate prin docking station USB-C se sting intermitent sau laptopul comută aleatoriu de pe Ethernet pe Wi-Fi.

## 1. Power-Cycle complet pe Docking Station
1. Deconectează cablul USB-C de la laptop.
2. Scoate alimentarea 220V din dock timp de **30 de secunde**.
3. Reconectează alimentarea, apoi cablul USB-C în portul Thunderbolt.

## 2. Verificare și repornire adaptor în PowerShell
\`\`\`PowerShell
Get-PnpDevice -Status Error | Format-Table Class, FriendlyName, Status -AutoSize
Get-NetAdapter | Where-Object { $_.InterfaceDescription -match "Realtek USB|DisplayLink|Wi-Fi" } | Restart-NetAdapter
\`\`\`

> Folosește exclusiv alimentatorul original de minimum 65W/90W livrat cu stația de andocare.`,
      contentEn: `## Common Symptoms
External monitors on a USB-C dock flicker or drop out, or the laptop switches randomly between dock Ethernet and Wi-Fi.

## 1. Full Docking Station Power-Cycle
1. Unplug the USB-C cable from the laptop.
2. Disconnect AC power from the dock for **30 seconds**.
3. Reconnect AC power first, then plug USB-C into the Thunderbolt port.

## 2. Inspect & Restart Adapters in PowerShell
\`\`\`PowerShell
Get-PnpDevice -Status Error | Format-Table Class, FriendlyName, Status -AutoSize
Get-NetAdapter | Where-Object { $_.InterfaceDescription -match "Realtek USB|DisplayLink|Wi-Fi" } | Restart-NetAdapter
\`\`\`

> Always use the original 65W/90W power adapter supplied with the docking station.`,
    },
    {
      slug: "desktop-no-post-led-triage",
      category: "PCS",
      titleRo: "Triaj Ecran Negru & Coduri LED POST (Dell OptiPlex / HP ProDesk)",
      titleEn: "Black Screen & POST LED Blink Code Triage (Dell OptiPlex / HP ProDesk)",
      summaryRo:
        "Cum deosebești o problemă de semnal video (Caps Lock activ) de un defect hardware RAM/PSU și cum resetezi driverul GPU.",
      summaryEn:
        "Distinguish video output issues (Caps Lock active) from RAM/PSU hardware faults and reset the Windows graphics driver.",
      tags: ["desktop", "pc", "post", "black-screen", "optiplex"],
      authorId: users.tech.id,
      viewCount: 29,
      contentRo: `## Test rapid Caps Lock
Apasă **Caps Lock** de 3 ori. Dacă LED-ul tastaturii răspunde, Windows a pornit dar semnalul video este blocat.

## Resetare Driver Video Windows
\`\`\`CMD
Win + Ctrl + Shift + B   (Resetează driverul grafic fără restart)
Win + P -> Enter         (Comută ieșirea pe monitorul principal)
\`\`\`

## Descărcare electrică (Flea Power Drain)
1. Scoate cablul de alimentare din spatele PC-ului.
2. Ține apăsat butonul **Power** 15 secunde.
3. Reconectează direct la priză/UPS și pornește unitatea.

> Dacă LED-ul Power clipește portocaliu (ex. 2 portocaliu + 3 alb pe Dell OptiPlex), notează secvența în tichetul IT.`,
      contentEn: `## Quick Caps Lock Check
Press **Caps Lock** 3 times. If the keyboard LED toggles, Windows booted normally and only display output is affected.

## Windows GPU Driver Reset
\`\`\`CMD
Win + Ctrl + Shift + B   (Resets Windows graphics driver without reboot)
Win + P -> Enter         (Restores primary monitor projection)
\`\`\`

## Flea Power Drain
1. Unplug the AC cord from the rear PSU.
2. Hold the front **Power** button for 15 seconds.
3. Plug directly into a verified outlet/UPS and power on.

> If the Power LED blinks amber/white (e.g., 2 amber + 3 white on Dell OptiPlex), include the pattern in your IT ticket.`,
    },
    {
      slug: "windows-print-spooler-offline-fix",
      category: "OFFICE_PRINTERS",
      titleRo: "Resetare Windows Print Spooler & Deblocare Imprimante HP / Zebra Offline",
      titleEn: "Resetting Windows Print Spooler & Recovering Offline HP / Zebra Printers",
      summaryRo:
        "Comenzi rapide pentru curățarea cozii de tipărire blocate și verificarea portului RAW 9100 pe imprimantele de birou și depozit.",
      summaryEn:
        "Fast commands to purge corrupted Windows print queues and test RAW TCP port 9100 on office and warehouse printers.",
      tags: ["printer", "spooler", "zebra", "awb", "hp", "offline"],
      authorId: users.tech.id,
      viewCount: 64,
      contentRo: `## 1. Curățare Print Spooler (CMD Administrator)
\`\`\`CMD
net stop spooler
del /Q /F /S "%systemroot%\\System32\\spool\\PRINTERS\\*.*"
net start spooler
\`\`\`

## 2. Verificare port IP & status imprimantă
\`\`\`PowerShell
Get-Printer | Select-Object Name, PrinterStatus, PortName | Format-Table -AutoSize
Test-NetConnection -ComputerName 192.168.10.51 -Port 9100
\`\`\`

> Recomandare: Evită porturile WSD pentru imprimantele de rețea — folosește întotdeauna **Standard TCP/IP Port** cu IP fix.`,
      contentEn: `## 1. Purge Print Spooler (Admin CMD)
\`\`\`CMD
net stop spooler
del /Q /F /S "%systemroot%\\System32\\spool\\PRINTERS\\*.*"
net start spooler
\`\`\`

## 2. Verify Printer Port & TCP 9100 Reachability
\`\`\`PowerShell
Get-Printer | Select-Object Name, PrinterStatus, PortName | Format-Table -AutoSize
Test-NetConnection -ComputerName 192.168.10.51 -Port 9100
\`\`\`

> Best Practice: Avoid WSD ports for shared network printers — always bind to a static **Standard TCP/IP Port**.`,
    },
    {
      slug: "datecs-dude-com-port-guide",
      category: "DATECS_PRINTERS",
      titleRo: "Ghid Datecs Fiscal (FP700 / FP800 / DP150 / WP500) — DUDE & Porturi COM",
      titleEn: "Datecs Fiscal Printers (FP700 / FP800 / DP150 / WP500) — DUDE & COM Port Guide",
      summaryRo:
        "Cum identifici rapid portul COM real alocat de Windows (FTDI/CP210x), baud rate 115200 și deblocarea procesului DUDE.",
      summaryEn:
        "How to detect the active Windows COM port (FTDI/CP210x), verify 115200 baud rate, and clear locked DUDE sessions.",
      tags: ["datecs", "dude", "fiscal", "com-port", "fp700", "fp800", "wp500"],
      authorId: users.tech.id,
      viewCount: 87,
      contentRo: `## Cauza principală
Mutarea cablului USB al imprimantei fiscale Datecs în alt port modifică numărul portului COM în Windows (ex. COM4 → COM6), iar **DUDE (Datecs Universal Driver Engine)** nu mai poate deschide portul salvat.

## 1. Detectare Port COM activ în PowerShell
\`\`\`PowerShell
Get-PnpDevice -Class Ports -Status OK | Format-Table FriendlyName, InstanceId -AutoSize
\`\`\`

## 2. Eliberare proces DUDE blocat
\`\`\`PowerShell
Get-Process -Name "*dude*" -ErrorAction SilentlyContinue
Stop-Process -Name "DUDE" -Force -ErrorAction SilentlyContinue
\`\`\`

## Parametri standard Marelvi
- **Baud Rate:** \`115200\` (FP700, FP800, DP150, WP500)
- **Mod aparat (DP25/DP150/WP50/WP500):** *Legătură PC / PC Mode*

> ATENȚIE FISCALĂ: Nu opri alimentarea imprimantei Datecs în timpul tipăririi unui bon deschis și nu emite Raport Z fără acordul casieriei.`,
      contentEn: `## Root Cause
Plugging a Datecs fiscal printer USB cable into a different port changes its Windows COM number (e.g., COM4 → COM6), causing **DUDE (Datecs Universal Driver Engine)** to fail opening the port.

## 1. Detect Active COM Port in PowerShell
\`\`\`PowerShell
Get-PnpDevice -Class Ports -Status OK | Format-Table FriendlyName, InstanceId -AutoSize
\`\`\`

## 2. Clear Hung DUDE Process Locking COM Port
\`\`\`PowerShell
Get-Process -Name "*dude*" -ErrorAction SilentlyContinue
Stop-Process -Name "DUDE" -Force -ErrorAction SilentlyContinue
\`\`\`

## Standard Marelvi Parameters
- **Baud Rate:** \`115200\` (FP700, FP800, DP150, WP500)
- **Device Mode (DP25/DP150/WP50/WP500):** *PC Link / PC Mode*

> FISCAL SAFETY: Never cut power mid-receipt and never emit a Z-Report mid-shift without cashier approval.`,
    },
    {
      slug: "lan-dns-dhcp-mapped-drives",
      category: "NETWORKS",
      titleRo: "Rețea LAN — Remediere DNS/DHCP & Reconectare Unități Partajate (SMB)",
      titleEn: "LAN Networking — Fixing DNS/DHCP Failures & Reconnecting SMB Mapped Drives",
      summaryRo:
        "Pașii esențiali pentru eliminarea adreselor APIPA 169.254.x.x, flush DNS și resetarea credențialelor expirate pentru \\\\nas-marelvi.",
      summaryEn:
        "Essential steps to recover from 169.254.x.x APIPA leases, flush DNS cache, and clear stale SMB credentials for \\\\nas-marelvi.",
      tags: ["network", "dns", "dhcp", "smb", "mapped-drive"],
      authorId: users.admin.id,
      viewCount: 51,
      contentRo: `## 1. Reînnoire DHCP & curățare DNS
\`\`\`CMD
ipconfig /release && ipconfig /renew && ipconfig /flushdns
nslookup nas-marelvi.marelvi.local
\`\`\`

## 2. Verificare port SMB 445 și credențiale
\`\`\`PowerShell
Test-NetConnection -ComputerName 10.10.20.10 -Port 445
net use
\`\`\`

> Dacă ți-ai schimbat parola Windows recent, deschide **Windows Credential Manager** și actualizează parola salvată pentru \`nas-marelvi\`.`,
      contentEn: `## 1. Renew DHCP Lease & Flush DNS
\`\`\`CMD
ipconfig /release && ipconfig /renew && ipconfig /flushdns
nslookup nas-marelvi.marelvi.local
\`\`\`

## 2. Verify SMB Port 445 & Active Mappings
\`\`\`PowerShell
Test-NetConnection -ComputerName 10.10.20.10 -Port 445
net use
\`\`\`

> If your Windows password changed recently, open **Windows Credential Manager** and update cached credentials for \`nas-marelvi\`.`,
    },
    {
      slug: "mikrotik-wan-failover-diagnostics",
      category: "ROUTERS",
      titleRo: "Router MikroTik CCR2004 — Verificare Failover WAN1 (DIGI) -> WAN2 (Orange)",
      titleEn: "MikroTik CCR2004 Router — WAN1 (DIGI) to WAN2 (Orange) Failover Diagnostics",
      summaryRo:
        "Ghid de verificare a stării interfețelor SFP/WAN, a tabelei de rute active și a LED-ului LOS de pe ONT-ul ISP.",
      summaryEn:
        "Guide to verifying SFP/WAN interfaces, active failover routes, and ISP ONT optical LOS link indicators.",
      tags: ["router", "mikrotik", "wan", "failover", "isp"],
      authorId: users.admin.id,
      viewCount: 23,
      contentRo: `## Verificare din stație (IP public de ieșire)
\`\`\`PowerShell
Test-Connection 1.1.1.1 -Count 4
(Invoke-RestMethod -Uri "https://api.ipify.org?format=json").ip
\`\`\`

## Diagnostic RouterOS (Doar echipa Infrastructură)
\`\`\`RouterOS / CLI
/ip route print where active=yes
/interface ethernet monitor ether1,sfp-sfpplus1 once
\`\`\`

> Nu apăsa niciodată butonul fizic RESET din spatele routerului și nu deconecta porturile marcate TRUNK.`,
      contentEn: `## Workstation Check (Active Egress IP)
\`\`\`PowerShell
Test-Connection 1.1.1.1 -Count 4
(Invoke-RestMethod -Uri "https://api.ipify.org?format=json").ip
\`\`\`

## RouterOS Diagnostics (Infrastructure Team Only)
\`\`\`RouterOS / CLI
/ip route print where active=yes
/interface ethernet monitor ether1,sfp-sfpplus1 once
\`\`\`

> Never press the recessed physical RESET button and never unplug labeled TRUNK cables.`,
    },
    {
      slug: "fortigate-vpn-anaf-efactura",
      category: "FIREWALLS",
      titleRo: "FortiGate 100F — Conectare FortiClient SSL-VPN & Whitelist ANAF e-Factura",
      titleEn: "FortiGate 100F — FortiClient SSL-VPN Troubleshooting & ANAF e-Factura Access",
      summaryRo:
        "Testarea porturilor 10443 (SSL-VPN) și 443 (api.anaf.ro), sincronizarea ceasului Windows pentru token MFA și verificarea politicilor.",
      summaryEn:
        "Testing TCP ports 10443 (SSL-VPN) and 443 (api.anaf.ro), syncing Windows time for MFA tokens, and validating firewall reachability.",
      tags: ["firewall", "fortigate", "vpn", "anaf", "efactura"],
      authorId: users.admin.id,
      viewCount: 47,
      contentRo: `## 1. Testare porturi VPN și ANAF API
\`\`\`PowerShell
Test-NetConnection -ComputerName vpn.marelvi.ro -Port 10443
Test-NetConnection -ComputerName api.anaf.ro -Port 443
\`\`\`

## 2. Sincronizare ceas Windows (pentru erori MFA / TLS)
\`\`\`PowerShell
w32tm /resync /force
\`\`\`

> Dacă FortiClient se oprește la **40%**, verifică portul 10443; dacă se oprește la **98%**, verifică adaptorul virtual Fortinet și credențialele AD.`,
      contentEn: `## 1. Test VPN & ANAF API Ports
\`\`\`PowerShell
Test-NetConnection -ComputerName vpn.marelvi.ro -Port 10443
Test-NetConnection -ComputerName api.anaf.ro -Port 443
\`\`\`

## 2. Resync Windows Clock (Fixes MFA / TLS Handshake Failures)
\`\`\`PowerShell
w32tm /resync /force
\`\`\`

> If FortiClient stalls at **40%**, check port 10443 reachability; if it stalls at **98%**, check the Fortinet virtual adapter and AD credentials.`,
    },
    {
      slug: "windows-server-rdp-sql-erp",
      category: "SERVERS",
      titleRo: "Server ERP & SQL (PowerEdge R750) — Diagnostic RDP & Servicii MSSQL",
      titleEn: "ERP & SQL Server (PowerEdge R750) — RDP & MSSQL Service Diagnostics",
      summaryRo:
        "Verificarea porturilor 3389/1433, eliberarea sesiunilor RDP blocate și repornirea sigură a serviciilor SQL Server / ERP.",
      summaryEn:
        "Checking TCP 3389/1433, inspecting hung RDP sessions, and safely restarting stopped SQL Server / ERP services.",
      tags: ["server", "rdp", "sql", "erp", "windows-server"],
      authorId: users.admin.id,
      viewCount: 38,
      contentRo: `## 1. Verificare porturi & spațiu liber pe disc
\`\`\`PowerShell
Test-NetConnection -ComputerName 10.10.20.5 -Port 3389
Test-NetConnection -ComputerName 10.10.20.5 -Port 1433
Get-PSDrive -PSProvider FileSystem | Select-Object Name, @{N="FreeGB";E={[math]::Round($_.Free/1GB,2)}}
\`\`\`

## 2. Verificare servicii SQL & ultimele erori
\`\`\`PowerShell
Get-Service -Name "MSSQL*","SQLSERVERAGENT" | Format-Table Name, Status
Get-EventLog -LogName Application -EntryType Error -Newest 10 | Format-Table TimeGenerated, Source, Message -Wrap
\`\`\`

> CRITICAL: Nu efectua hard-reboot pe serverul SQL în timpul programului de facturare — verifică mai întâi spațiul liber pe volume.`,
      contentEn: `## 1. Check Ports & Free Disk Space
\`\`\`PowerShell
Test-NetConnection -ComputerName 10.10.20.5 -Port 3389
Test-NetConnection -ComputerName 10.10.20.5 -Port 1433
Get-PSDrive -PSProvider FileSystem | Select-Object Name, @{N="FreeGB";E={[math]::Round($_.Free/1GB,2)}}
\`\`\`

## 2. Inspect SQL Services & Recent Application Errors
\`\`\`PowerShell
Get-Service -Name "MSSQL*","SQLSERVERAGENT" | Format-Table Name, Status
Get-EventLog -LogName Application -EntryType Error -Newest 10 | Format-Table TimeGenerated, Source, Message -Wrap
\`\`\`

> CRITICAL: Never hard-reboot the SQL server during active billing hours — verify volume free space first.`,
    },
    {
      slug: "synology-nas-smb-raid-procedure",
      category: "DATA_STORAGE",
      titleRo: "Synology NAS Central — Permisiuni SMB & Procedură Sigură RAID Degraded",
      titleEn: "Synology Central NAS — SMB Permissions & Safe RAID Degraded Procedure",
      summaryRo:
        "Pașii obligatorii la primirea unei alerte S.M.A.R.T. sau RAID Degraded și verificarea grupurilor Active Directory.",
      summaryEn:
        "Mandatory steps when receiving a S.M.A.R.T. or RAID Degraded alert, plus Active Directory SMB permission verification.",
      tags: ["nas", "synology", "raid", "smb", "storage"],
      authorId: users.admin.id,
      viewCount: 31,
      contentRo: `## 1. Verificare matrice RAID prin SSH (Admin)
\`\`\`Bash
cat /proc/mdstat
sudo mdadm --detail /dev/md2 | grep -E "State|Active Devices|Failed Devices|spare"
\`\`\`

## 2. Verificare credențiale SMB pe stația utilizatorului
\`\`\`CMD
whoami /groups | findstr /I "Marelvi"
cmdkey /list | findstr /I "nas"
\`\`\`

> PERICOL PIERDERE DATE: Confirmă întotdeauna numărul exact al bay-ului defect în **DSM Storage Manager** și starea backup-ului Hyper Backup înainte de înlocuirea unui disc.`,
      contentEn: `## 1. Inspect RAID Array via SSH (Admin)
\`\`\`Bash
cat /proc/mdstat
sudo mdadm --detail /dev/md2 | grep -E "State|Active Devices|Failed Devices|spare"
\`\`\`

## 2. Check User SMB Credentials on Windows
\`\`\`CMD
whoami /groups | findstr /I "Marelvi"
cmdkey /list | findstr /I "nas"
\`\`\`

> DATA LOSS WARNING: Always verify the exact failed drive bay in **DSM Storage Manager** and confirm Hyper Backup completion before pulling a disk.`,
    },
    {
      slug: "hikvision-cctv-poe-power-cycle",
      category: "VIDEO_CAMERAS",
      titleRo: "CCTV Hikvision / NVR Depozit — Recuperare Cameră Offline prin Power-Cycle PoE",
      titleEn: "Warehouse Hikvision CCTV / NVR — Recovering Offline Cameras via PoE Power-Cycle",
      summaryRo:
        "Testarea portului RTSP 554 și repornirea controlată a portului PoE pe switch-urile Cisco / MikroTik fără a afecta celelalte camere.",
      summaryEn:
        "Testing RTSP port 554 and performing a controlled single-port PoE bounce on Cisco / MikroTik switches without disrupting other cameras.",
      tags: ["cctv", "hikvision", "nvr", "poe", "camera"],
      authorId: users.admin.id,
      viewCount: 35,
      contentRo: `## 1. Verificare ping și port RTSP (554)
\`\`\`PowerShell
Test-NetConnection -ComputerName 10.10.50.24 -Port 554
Test-NetConnection -ComputerName 10.10.50.24 -Port 80
\`\`\`

## 2. Power-Cycle Port PoE (Switch administrat)
\`\`\`RouterOS / CLI
# Cisco Catalyst:
interface Gi1/0/14
 power inline never
 power inline auto

# MikroTik CRS:
/interface ethernet poe set ether14 poe-out=off
:delay 10s
/interface ethernet poe set ether14 poe-out=auto-on
\`\`\`

> Așteaptă 60 de secunde după repornirea PoE pentru ca fluxul ONVIF/RTSP să se reconecteze automat pe NVR.`,
      contentEn: `## 1. Test Camera Reachability & RTSP Port (554)
\`\`\`PowerShell
Test-NetConnection -ComputerName 10.10.50.24 -Port 554
Test-NetConnection -ComputerName 10.10.50.24 -Port 80
\`\`\`

## 2. PoE Port Bounce (Managed Switch)
\`\`\`RouterOS / CLI
# Cisco Catalyst:
interface Gi1/0/14
 power inline never
 power inline auto

# MikroTik CRS:
/interface ethernet poe set ether14 poe-out=off
:delay 10s
/interface ethernet poe set ether14 poe-out=auto-on
\`\`\`

> Wait 60 seconds after bouncing PoE for the ONVIF/RTSP stream to automatically reconnect on the NVR.`,
    },
  ];

  for (const art of articles) {
    await prisma.knowledgeArticle.upsert({
      where: { slug: art.slug },
      update: {
        category: art.category,
        titleRo: art.titleRo,
        titleEn: art.titleEn,
        summaryRo: art.summaryRo,
        summaryEn: art.summaryEn,
        contentRo: art.contentRo,
        contentEn: art.contentEn,
        tagsJson: JSON.stringify(art.tags),
        isPublished: true,
      },
      create: {
        slug: art.slug,
        category: art.category,
        titleRo: art.titleRo,
        titleEn: art.titleEn,
        summaryRo: art.summaryRo,
        summaryEn: art.summaryEn,
        contentRo: art.contentRo,
        contentEn: art.contentEn,
        tagsJson: JSON.stringify(art.tags),
        isPublished: true,
        viewCount: art.viewCount,
        authorId: art.authorId,
      },
    });
  }

  // Seed realistic 30-day DeflectionEvent history if empty (idempotent)
  const existingDeflections = await prisma.deflectionEvent.count();
  if (existingDeflections === 0) {
    const playbooks = await prisma.playbook.findMany({
      select: { id: true, category: true },
    });
    if (playbooks.length > 0) {
      const now = Date.now();
      const events = [];
      for (let dayOffset = 0; dayOffset < 28; dayOffset++) {
        const countForDay = (dayOffset % 3) + 1;
        for (let k = 0; k < countForDay; k++) {
          const pb = playbooks[(dayOffset + k) % playbooks.length];
          events.push({
            playbookId: pb.id,
            userId: users.employee.id,
            category: pb.category,
            stepsTaken: 2 + ((dayOffset + k) % 4),
            createdAt: new Date(
              now - dayOffset * 24 * 60 * 60 * 1000 - k * 3 * 60 * 60 * 1000
            ),
          });
        }
      }
      await prisma.deflectionEvent.createMany({ data: events });
    }
  }
}
