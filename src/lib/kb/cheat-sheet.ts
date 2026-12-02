import type { ItCategory } from "@/types/domain";

export interface CheatSheetCommand {
  id: string;
  category: ItCategory;
  shell: "PowerShell" | "CMD" | "Bash" | "RouterOS / CLI";
  titleRo: string;
  titleEn: string;
  descriptionRo: string;
  descriptionEn: string;
  command: string;
}

export const QUICK_COMMAND_CHEAT_SHEET: CheatSheetCommand[] = [
  {
    id: "dns-flush",
    category: "NETWORKS",
    shell: "CMD",
    titleRo: "Resetare Cache DNS & Reînnoire IP (DHCP)",
    titleEn: "Flush DNS Cache & Renew DHCP Lease",
    descriptionRo:
      "Rezolvă erorile de rezoluție internă (nas-marelvi / erp) sau adresele APIPA 169.254.x.x.",
    descriptionEn:
      "Fixes internal DNS resolution issues (nas-marelvi / erp) or 169.254.x.x APIPA leases.",
    command: "ipconfig /release && ipconfig /renew && ipconfig /flushdns",
  },
  {
    id: "print-spooler",
    category: "OFFICE_PRINTERS",
    shell: "CMD",
    titleRo: "Deblocare Coadă Imprimantă (Print Spooler)",
    titleEn: "Reset Stuck Windows Print Spooler",
    descriptionRo:
      "Oprește serviciul Spooler, șterge job-urile blocate din coadă și repornește tipărirea (Rulează ca Administrator).",
    descriptionEn:
      "Stops Spooler service, purges corrupted print jobs, and restarts printing (Run as Admin).",
    command:
      'net stop spooler && del /Q /F /S "%systemroot%\\System32\\spool\\PRINTERS\\*.*" && net start spooler',
  },
  {
    id: "datecs-com-ports",
    category: "DATECS_PRINTERS",
    shell: "PowerShell",
    titleRo: "Verificare Porturi COM Datecs (FP700/FP800/DP150/WP500)",
    titleEn: "Inspect Datecs Fiscal COM Ports (FP700/FP800/DP150/WP500)",
    descriptionRo:
      "Identifică portul COM real alocat de Windows pentru cablul USB/FTDI înainte de configurarea DUDE.",
    descriptionEn:
      "Lists active Windows COM serial ports (FTDI / CP210x) to match DUDE configuration.",
    command:
      "Get-PnpDevice -Class Ports -Status OK | Format-Table FriendlyName, InstanceId -AutoSize",
  },
  {
    id: "anaf-erp-ports",
    category: "FIREWALLS",
    shell: "PowerShell",
    titleRo: "Test Porturi ANAF e-Factura (443) & ERP / VPN",
    titleEn: "Test ANAF e-Factura (443), ERP & VPN Ports",
    descriptionRo:
      "Verifică dacă FortiGate permite traficul către api.anaf.ro, serverul ERP și gateway-ul SSL-VPN.",
    descriptionEn:
      "Tests outbound TCP connectivity to api.anaf.ro, internal ERP, and FortiGate SSL-VPN.",
    command:
      "Test-NetConnection -ComputerName api.anaf.ro -Port 443; Test-NetConnection -ComputerName vpn.marelvi.ro -Port 10443",
  },
  {
    id: "sql-erp-service",
    category: "SERVERS",
    shell: "PowerShell",
    titleRo: "Status Servicii SQL Server & Spațiu Liber Volum",
    titleEn: "Check SQL Server Services & Free Disk Space",
    descriptionRo:
      "Verifică dacă MSSQLSERVER rulează și confirmă că discurile C:/D: au spațiu suficient.",
    descriptionEn:
      "Checks MSSQLSERVER service state and verifies free space on C:/D: volumes.",
    command:
      'Get-Service -Name "MSSQL*","SQLSERVERAGENT" | Format-Table Name, Status; Get-PSDrive -PSProvider FileSystem',
  },
  {
    id: "nas-raid-health",
    category: "DATA_STORAGE",
    shell: "Bash",
    titleRo: "Verificare Matrice RAID pe Synology / Linux NAS",
    titleEn: "Inspect RAID Array Health on Synology / Linux NAS",
    descriptionRo:
      "Afișează starea volumului mdadm, discurile active, defecte și Hot Spare (SSH Admin).",
    descriptionEn:
      "Displays mdadm RAID state, active/failed drives, and Hot Spare status (SSH Admin).",
    command:
      'cat /proc/mdstat && sudo mdadm --detail /dev/md2 | grep -E "State|Active|Failed|spare"',
  },
  {
    id: "cctv-rtsp-poe",
    category: "VIDEO_CAMERAS",
    shell: "PowerShell",
    titleRo: "Test Cameră IP CCTV (Ping + RTSP 554)",
    titleEn: "Test CCTV IP Camera Reachability (Ping + RTSP 554)",
    descriptionRo:
      "Verifică dacă o cameră Hikvision/Dahua din depozit răspunde pe rețea și pe portul video RTSP.",
    descriptionEn:
      "Verifies network and RTSP video port 554 reachability for a warehouse Hikvision/Dahua camera.",
    command: "Test-NetConnection -ComputerName 10.10.50.24 -Port 554",
  },
  {
    id: "wifi-dock-reset",
    category: "LAPTOPS",
    shell: "PowerShell",
    titleRo: "Diagnostic Wi-Fi & Repornire Adaptor USB-C Dock",
    titleEn: "Wi-Fi Signal Check & USB-C Dock Adapter Reset",
    descriptionRo:
      "Afișează semnalul MARELVI-CORP și repornește placa de rețea fără reboot complet.",
    descriptionEn:
      "Displays MARELVI-CORP Wi-Fi signal stats and bounces the wireless interface.",
    command: 'netsh wlan show interfaces; Restart-NetAdapter -Name "Wi-Fi" -Confirm:$false',
  },
];
