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

export const NETWORK_PHASE3_PLAYBOOKS: PlaybookSeedInput[] = [
  // NETWORKS #2: Limited connectivity / IP conflict
  {
    category: "NETWORKS",
    slug: "networks-ip-conflict-limited",
    titleRo: "Rețele — Conectivitate Limitată & Conflict Adresă IP (Duplicate IP)",
    titleEn: "Networks — Limited Connectivity & Duplicate IP Address Conflict",
    summaryRo:
      "Detectarea conflictelor de IP static vs. DHCP (ARP duplicate) și remedierea conexiunilor Windows 'No Internet, Secured'.",
    summaryEn:
      "Detect static vs. DHCP IP address conflicts (duplicate ARP) and resolve Windows 'No Internet, Secured' states.",
    deflectionCount: 13,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică tabela ARP și evenimentele de conflict IP (Event ID 4199)", en: "Check ARP table & Windows IP Conflict events (Event ID 4199)" },
        instruction: {
          ro: "Rulează comanda PowerShell de mai jos pentru a verifica dacă placa de rețea este pe DHCP și dacă Windows a raportat un conflict de IP.",
          en: "Run the PowerShell snippet below to confirm DHCP is enabled and inspect recent IP conflict events.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Verifică DHCP și erori conflict IP (4199)", en: "Check DHCP status and IP conflict events (4199)" },
          code: `Get-NetIPInterface -AddressFamily IPv4 | Select-Object InterfaceAlias, Dhcp, ConnectionState | Format-Table\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=4199} -MaxEvents 3 -ErrorAction SilentlyContinue`,
        },
        question: { ro: "A apărut un conflict IP sau adaptorul avea un IP static greșit?", en: "Did you spot an IP conflict or an incorrect static IP?" },
        yesLabel: { ro: "Da, conflict / IP static", en: "Yes, conflict / static IP" },
        noLabel: { ro: "Nu, DHCP activ dar limitat", en: "No, DHCP enabled but limited" },
        yesNextStepId: "step-2-renew",
        noNextStepId: "step-2-renew",
      },
      {
        id: "step-2-renew",
        title: { ro: "Curăță cache-ul ARP și obține un IP nou prin DHCP", en: "Flush ARP cache & renew DHCP lease" },
        instruction: {
          ro: "Eliberează IP-ul curent, golește tabela ARP și solicită o adresă nouă de la serverul DHCP.",
          en: "Release the current IP, clear the ARP cache, and request a fresh lease from the DHCP server.",
        },
        command: {
          shell: "CMD",
          label: { ro: "Curățare ARP și reînnoire DHCP", en: "Clear ARP cache and renew DHCP" },
          code: `arp -d *\nipconfig /release && ipconfig /renew && ipconfig /flushdns`,
        },
        question: { ro: "Conectivitatea completă la rețea și internet a revenit?", en: "Is full LAN and internet connectivity restored?" },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, necesită verificare switch/DHCP", en: "No, needs switch/DHCP check" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Conflictul IP a fost eliminat și stația este online.", "IP conflict cleared and workstation is online."),
      esc("Escalează către Infrastructură pentru identificarea dispozitivului cu IP static duplicat.", "Escalate to Infrastructure to locate the rogue static IP device."),
    ],
  },

  // NETWORKS #3: Warehouse AP roaming drops
  {
    category: "NETWORKS",
    slug: "networks-warehouse-ap-roaming",
    titleRo: "Rețele — Deconectări Roaming Wi-Fi între Access Point-uri (Depozit)",
    titleEn: "Networks — Warehouse Wi-Fi AP Roaming Drops",
    summaryRo:
      "Diagnostic pentru terminale mobile / laptopuri care pierd sesiunea ERP la deplasarea între culoarele Depozitului Logistic.",
    summaryEn:
      "Diagnose handheld scanners and laptops dropping ERP sessions when roaming between Warehouse Access Points.",
    deflectionCount: 11,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică BSSID-ul (Access Point-ul) curent și puterea semnalului", en: "Inspect active AP BSSID & signal percentage" },
        instruction: {
          ro: "Rulează `netsh wlan show interfaces` exact în zona din depozit unde pică semnalul și notează BSSID-ul și procentul de semnal (`Signal`).",
          en: "Run `netsh wlan show interfaces` in the warehouse aisle where drops occur and note the BSSID and Signal %.",
        },
        command: {
          shell: "CMD",
          label: { ro: "Afișează BSSID, canal și semnal Wi-Fi", en: "Show Wi-Fi BSSID, channel, and signal strength" },
          code: `netsh wlan show interfaces | findstr /R /C:"SSID" /C:"BSSID" /C:"Channel" /C:"Signal"`,
        },
        question: { ro: "Semnalul scade sub 45% (sticky client blocat pe un AP îndepărtat)?", en: "Does signal drop below 45% (sticky client stuck on a distant AP)?" },
        yesLabel: { ro: "Da, semnal slab (<45%)", en: "Yes, weak signal (<45%)" },
        noLabel: { ro: "Nu, semnal bun dar pică ERP", en: "No, strong signal but drops" },
        yesNextStepId: "step-2-roam",
        noNextStepId: "step-escalate",
      },
      {
        id: "step-2-roam",
        title: { ro: "Forțează reconectarea pe AP-ul cel mai apropiat și setează Roaming Aggressiveness", en: "Re-associate to nearest AP & raise Roaming Aggressiveness" },
        instruction: {
          ro: "Deconectează și reconectează Wi-Fi pe `MARELVI-CORP`. Pe laptopuri Windows, în Device Manager -> Wi-Fi Adapter -> Advanced -> **Roaming Aggressiveness**, crește nivelul la **Medium-High**.",
          en: "Toggle Wi-Fi to re-associate with the closest AP. On Windows laptops, increase **Roaming Aggressiveness** to **Medium-High** in Device Manager -> Wi-Fi Adapter -> Advanced.",
        },
        question: { ro: "Dispozitivul comută fluid între Access Point-uri acum?", en: "Does the device roam smoothly between APs now?" },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, zonă fără acoperire / AP picat", en: "No, dead zone / AP offline" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Roaming-ul Wi-Fi din depozit a fost stabilizat.", "Warehouse Wi-Fi roaming stabilized."),
      esc("Escalează către Infrastructură cu BSSID-ul și culoarul afectat pentru verificare AP PoE.", "Escalate to Infrastructure with the BSSID and warehouse aisle to inspect the AP."),
    ],
  },

  // NETWORKS #4: VLAN port mismatch
  {
    category: "NETWORKS",
    slug: "networks-vlan-port-mismatch",
    titleRo: "Rețele — Nepotrivire VLAN pe Priza de Perete (Subrețea Greșită)",
    titleEn: "Networks — Wall Jack VLAN Port Mismatch (Wrong Subnet)",
    summaryRo:
      "Identificarea prizelor RJ45 alocate pe VLAN greșit (ex. VLAN 50 CCTV sau Guest în loc de VLAN 10 Corp) după mutarea unui birou.",
    summaryEn:
      "Identify wall jacks patched to the wrong VLAN (e.g., CCTV VLAN 50 or Guest instead of Corp VLAN 10) after desk moves.",
    deflectionCount: 7,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică subrețeaua IP primită și numărul etichetei prizei de perete", en: "Check assigned IP subnet & wall jack patch label" },
        instruction: {
          ro: "Subrețele Marelvi: **10.10.10.x** = VLAN 10 Corp HQ, **10.10.40.x** = VLAN 40 Depozit, **10.10.50.x** = VLAN 50 CCTV (fără acces ERP). Notează codul etichetei de pe priza de perete (ex. `P-14`).",
          en: "Marelvi subnets: **10.10.10.x** = HQ Corp, **10.10.40.x** = Warehouse, **10.10.50.x** = CCTV (no ERP access). Note the wall jack label (e.g., `P-14`).",
        },
        command: {
          shell: "CMD",
          label: { ro: "Verifică IP-ul și gateway-ul primit pe priza curentă", en: "Check current IP and gateway on this wall jack" },
          code: `ipconfig | findstr /R /C:"IPv4" /C:"Default Gateway"`,
        },
        question: { ro: "IP-ul primit este într-o altă subrețea decât cea a departamentului tău?", en: "Is the assigned IP in a different subnet than your department's VLAN?" },
        yesLabel: { ro: "Da, subrețea/VLAN greșit", en: "Yes, wrong VLAN/subnet" },
        noLabel: { ro: "Nu, subrețea corectă", en: "No, subnet is correct" },
        yesNextStepId: "step-escalate",
        noNextStepId: "step-resolved",
      },
      ok("Subrețeaua VLAN a fost confirmată corectă.", "VLAN subnet confirmed correct."),
      esc("Escalează către Infrastructură cu numărul prizei (ex. P-14) pentru reconfigurarea portului pe Cisco Catalyst 2960-X.", "Escalate to Infrastructure with the wall jack ID to re-tag the Cisco switch port."),
    ],
  },

  // ROUTERS #2: DHCP pool exhaustion
  {
    category: "ROUTERS",
    slug: "routers-dhcp-pool-exhaustion",
    titleRo: "Routere — Epuizare Pool DHCP (Stațiile Noi Nu Primesc IP)",
    titleEn: "Routers — DHCP Pool Exhaustion (New Devices Fail to Obtain IP)",
    summaryRo:
      "Verificarea ocupării pool-ului DHCP pe MikroTik CCR2004 și eliberarea lease-urilor expirate/stale.",
    summaryEn:
      "Inspect MikroTik CCR2004 DHCP pool utilization and purge stale/expired leases when new clients cannot get IPs.",
    deflectionCount: 6,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică dacă dispozitivele deja conectate au rețea în timp ce cele noi primesc 169.254.x.x", en: "Confirm existing devices work while new devices get 169.254.x.x" },
        instruction: {
          ro: "Acesta este simptomul clasic al epuizării pool-ului DHCP. Tehnicienii IT pot verifica numărul de lease-uri active în RouterOS.",
          en: "Existing devices staying online while new arrivals get APIPA 169.254.x.x is the classic sign of DHCP pool exhaustion. IT can inspect leases in RouterOS.",
        },
        command: {
          shell: "RouterOS / CLI",
          label: { ro: "Verifică pool-ul DHCP și lease-urile active pe MikroTik", en: "Check MikroTik DHCP pool and active leases" },
          code: `/ip pool used print count-only\n/ip dhcp-server lease print count-only where status=bound\n/ip dhcp-server lease remove [find dynamic=yes status=waiting]`,
        },
        question: { ro: "După curățarea lease-urilor blocate, dispozitivele noi primesc IP valid?", en: "Do new devices obtain valid IPs after clearing stale leases?" },
        yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
        noLabel: { ro: "Nu, pool-ul trebuie extins", en: "No, pool needs expansion" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Pool-ul DHCP distribuie din nou adrese IP valide.", "DHCP pool is assigning valid IP addresses again."),
      esc("Escalează către Infrastructură pentru extinderea subrețelei / reducerea Lease Time pe MikroTik.", "Escalate to Infrastructure to expand the DHCP range or shorten lease times."),
    ],
  },

  // ROUTERS #3: Safe reboot & config backup checklist
  {
    category: "ROUTERS",
    slug: "routers-safe-reboot-backup",
    titleRo: "Routere — Checklist Backup Configurație & Repornire Sigură (MikroTik / Cisco)",
    titleEn: "Routers — Safe Reboot & Configuration Backup Checklist",
    summaryRo:
      "Procedură obligatorie de export backup configurație și verificare fereastră de mentenanță înainte de repornirea routerului de margine.",
    summaryEn:
      "Mandatory configuration export and maintenance window verification before rebooting the edge router.",
    deflectionCount: 5,
    steps: [
      {
        id: "step-1",
        title: { ro: "Salvează backup-ul configurației curente înainte de orice repornire", en: "Export current router config backup prior to reboot" },
        instruction: {
          ro: "Înainte de a reporni routerul Edge HQ (`10.10.0.1`), exportă configurația text și backup-ul binar și anunță echipele de Casierie/Depozit (întrerupere ~90 secunde).",
          en: "Before rebooting the HQ Edge router (`10.10.0.1`), export both text and binary backups and notify Cashier/Warehouse teams (~90s outage).",
        },
        command: {
          shell: "RouterOS / CLI",
          label: { ro: "Export configurație + backup binar MikroTik", en: "Export MikroTik config & binary backup" },
          code: `/system backup save name=marelvi-pre-reboot\n/export terse file=marelvi-pre-reboot-cfg`,
        },
        safetyNote: {
          ro: "Nu scoate alimentarea fizic în timpul unui upgrade RouterOS/Firmware — așteaptă finalizarea completă!",
          en: "Never pull power during a RouterOS/Firmware upgrade — wait for clean reboot completion!",
        },
        question: { ro: "Backup-ul a fost salvat și repornirea controlată a restabilit traficul?", en: "Was backup saved and did the controlled reboot restore traffic?" },
        yesLabel: { ro: "Da, router stabil", en: "Yes, router stable" },
        noLabel: { ro: "Nu, probleme după reboot", en: "No, issues post-reboot" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Repornirea sigură a routerului s-a finalizat fără incidente.", "Safe router reboot completed cleanly."),
      esc("Escalează imediat către Infrastructură pentru restaurare din backup prin consolă serială.", "Escalate immediately to Infrastructure for console backup restore."),
    ],
  },

  // ROUTERS #4: High latency diagnostics
  {
    category: "ROUTERS",
    slug: "routers-high-latency-diagnostics",
    titleRo: "Routere — Latență Ridicată (Ping Mare) & Pierdere Pachete (Packet Loss)",
    titleEn: "Routers — High Latency & Packet Loss Diagnostics",
    summaryRo:
      "Izolarea latenței între LAN intern, routerul de margine și ISP folosind ping continuu și pathping/mtr.",
    summaryEn:
      "Isolate whether high latency originates in internal LAN, the edge router, or the upstream ISP via pathping/ping.",
    deflectionCount: 9,
    steps: [
      {
        id: "step-1",
        title: { ro: "Compară latența către Gateway (10.10.0.1) vs. Internet (1.1.1.1)", en: "Compare latency to Gateway (10.10.0.1) vs. Internet (1.1.1.1)" },
        instruction: {
          ro: "Rulează testul de latență de mai jos. Dacă ping-ul către `10.10.0.1` este >10ms, problema e în LAN/Wi-Fi; dacă `10.10.0.1` este <2ms dar `1.1.1.1` are >80ms sau pierderi, problema e pe WAN/ISP.",
          en: "Run the latency check below. >10ms to `10.10.0.1` points to local LAN/Wi-Fi; <2ms to gateway with >80ms or drops to `1.1.1.1` points to WAN/ISP saturation.",
        },
        command: {
          shell: "CMD",
          label: { ro: "Test ping comparativ LAN vs. WAN", en: "Compare LAN gateway vs. WAN latency" },
          code: `ping -n 10 10.10.0.1\nping -n 10 1.1.1.1`,
        },
        question: { ro: "Latența a fost un vârf temporar (ex. backup cloud) și acum ping-ul e sub 25ms?", en: "Was latency a brief spike and is ping now below 25ms?" },
        yesLabel: { ro: "Da, latență normală", en: "Yes, latency normal" },
        noLabel: { ro: "Nu, pierderi constante de pachete", en: "No, sustained packet loss" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Latența rețelei a revenit în parametri normali.", "Network latency is back within normal thresholds."),
      esc("Escalează către Infrastructură cu rezultatul ping/tracert pentru verificare QoS / bandă ISP.", "Escalate to Infrastructure with ping/tracert logs for QoS or ISP investigation."),
    ],
  },

  // FIREWALLS #2: NAT / port-forwarding verification
  {
    category: "FIREWALLS",
    slug: "firewalls-nat-port-forwarding",
    titleRo: "Firewall-uri — Verificare NAT / Port-Forwarding (FortiGate VIP)",
    titleEn: "Firewalls — NAT & Port-Forwarding Verification (FortiGate VIP)",
    summaryRo:
      "Diagnosticarea serviciilor interne expuse prin Virtual IP (VIP) care nu mai răspund din exterior sau între site-uri.",
    summaryEn:
      "Troubleshoot internal services published via FortiGate Virtual IP (VIP) failing external or inter-site connections.",
    deflectionCount: 6,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică dacă serviciul răspunde local (LAN) înainte de a verifica firewall-ul", en: "Verify service responds on local LAN before inspecting NAT" },
        instruction: {
          ro: "Testează mai întâi portul direct pe IP-ul intern al serverului, apoi pe IP-ul/domeniul public pentru a confirma dacă blocarea este în FortiGate VIP.",
          en: "Test the service port directly against the internal server IP first, then against the public endpoint to isolate FortiGate NAT/VIP.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Compară testul TCP intern vs. extern", en: "Compare internal vs. external TCP port reachability" },
          code: `Test-NetConnection -ComputerName 10.10.20.5 -Port 443\nTest-NetConnection -ComputerName erp.marelvi.ro -Port 443`,
        },
        question: { ro: "Serviciul răspunde intern dar eșuează din exterior (necesită verificare politică VIP)?", en: "Does it respond internally while failing externally (VIP policy check)?" },
        yesLabel: { ro: "Da, blocat pe extern (VIP)", en: "Yes, blocked externally" },
        noLabel: { ro: "Nu, ambele merg acum", en: "No, both reachable now" },
        yesNextStepId: "step-escalate",
        noNextStepId: "step-resolved",
      },
      ok("Conectivitatea NAT / VIP este verificată și funcțională.", "NAT / VIP connectivity verified and operational."),
      esc("Escalează către Infrastructură pentru rularea `diagnose debug flow` pe FortiGate 100F.", "Escalate to Infrastructure to run `diagnose debug flow` on FortiGate 100F."),
    ],
  },

  // FIREWALLS #3: Suspicious traffic quarantine steps
  {
    category: "FIREWALLS",
    slug: "firewalls-suspicious-traffic-quarantine",
    titleRo: "Firewall-uri — Izolare Stație cu Trafic Suspect / Alertă Malware IPS",
    titleEn: "Firewalls — Suspicious Traffic & Malware IPS Quarantine Procedure",
    summaryRo:
      "Pași de urgență pentru izolarea imediată a unei stații care declanșează alerte FortiGate IPS / Botnet C&C.",
    summaryEn:
      "Emergency containment steps to isolate a workstation triggering FortiGate IPS / Botnet C&C alerts.",
    deflectionCount: 5,
    steps: [
      {
        id: "step-1",
        title: { ro: "Deconectează stația de la rețea (cablu LAN + Wi-Fi) FĂRĂ a o opri din curent", en: "Disconnect workstation from LAN & Wi-Fi WITHOUT powering off" },
        instruction: {
          ro: "1. Scoate cablul RJ45 și activează Modul Avion pentru a opri răspândirea laterală către serverul ERP/NAS.\n2. Nu șterge fișiere și nu reporni PC-ul (memoria RAM păstrează dovezile pentru analiza IT).",
          en: "1. Unplug RJ45 and enable Airplane Mode immediately to prevent lateral movement to ERP/NAS.\n2. Do NOT delete files or reboot (volatile memory preserves forensic artifacts).",
        },
        safetyNote: {
          ro: "INCIDENT DE SECURITATE: Orice alertă ransomware/botnet se escalează obligatoriu ca tichet CRITICAL către Infrastructură!",
          en: "SECURITY INCIDENT: Any ransomware/botnet alert MUST be escalated immediately as a CRITICAL ticket to Infrastructure!",
        },
        question: { ro: "Stația a fost izolată fizic de la rețea și ești pregătit să escalezi incidentul CRITICAL?", en: "Is the workstation physically isolated from the network and ready to escalate?" },
        yesLabel: { ro: "Da, izolată — escalez CRITICAL", en: "Yes, isolated — escalate CRITICAL" },
        noLabel: { ro: "Alertă fals pozitiv confirmată IT", en: "Confirmed false positive by IT" },
        yesNextStepId: "step-escalate",
        noNextStepId: "step-resolved",
      },
      ok("Verificarea alertei de securitate a fost închisă ca fals pozitiv.", "Security alert verified and closed."),
      esc("Escalează ACUM cu prioritate CRITICAL — include codul de inventar al stației și ora exactă a alertei.", "Escalate NOW with CRITICAL priority — include asset tag and exact alert timestamp."),
    ],
  },

  // FIREWALLS #4: SSL-VPN client certificate error
  {
    category: "FIREWALLS",
    slug: "firewalls-ssl-vpn-certificate-error",
    titleRo: "Firewall-uri — Eroare Certificat SSL-VPN FortiClient (Security Warning / Invalid Cert)",
    titleEn: "Firewalls — FortiClient SSL-VPN Client Certificate Error",
    summaryRo:
      "Remedierea erorilor de certificat SSL expirat/neîncrezut în FortiClient și reimportarea profilului VPN Marelvi.",
    summaryEn:
      "Fix untrusted or expired SSL certificate warnings in FortiClient and verify system clock / root CA store.",
    deflectionCount: 14,
    steps: [
      {
        id: "step-1",
        title: { ro: "Verifică data sistemului și certificatul serverului vpn.marelvi.ro", en: "Verify system date & inspect vpn.marelvi.ro certificate" },
        instruction: {
          ro: "O dată greșită pe laptop face ca orice certificat valid să apară „Expired”. Sincronizează ceasul și verifică lanțul de încredere.",
          en: "An incorrect laptop clock causes valid SSL certificates to fail as 'Expired'. Sync time and verify the remote port.",
        },
        command: {
          shell: "PowerShell",
          label: { ro: "Verifică ora locală și conectivitatea VPN 10443", en: "Check local time and VPN port 10443" },
          code: `Get-Date\nw32tm /resync /force\nTest-NetConnection -ComputerName vpn.marelvi.ro -Port 10443`,
        },
        question: { ro: "FortiClient acceptă certificatul și se conectează după sincronizarea orei?", en: "Does FortiClient accept the certificate and connect after time sync?" },
        yesLabel: { ro: "Da, VPN conectat", en: "Yes, VPN connected" },
        noLabel: { ro: "Nu, certificat client lipsă/expirat", en: "No, client cert missing/expired" },
        yesNextStepId: "step-resolved",
        noNextStepId: "step-escalate",
      },
      ok("Conexiunea FortiClient SSL-VPN a fost restabilită.", "FortiClient SSL-VPN connection restored."),
      esc("Escalează către Infrastructură pentru re-emiterea certificatului client sau reînnoirea certificatului FortiGate.", "Escalate to Infrastructure to reissue the client certificate or renew the FortiGate SSL cert."),
    ],
  },
];
