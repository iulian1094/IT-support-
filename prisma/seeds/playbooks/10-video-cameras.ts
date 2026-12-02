import type { PlaybookSeedInput } from "./01-laptops";

export const videoCamerasPlaybook: PlaybookSeedInput = {
  category: "VIDEO_CAMERAS",
  slug: "cctv-camera-offline-poe",
  titleRo: "Camere Video (CCTV / NVR / DVR) — Cameră Offline / No Video & Power-Cycle Port PoE",
  titleEn: "Video Cameras (CCTV / NVR / DVR) — Camera Offline / No Video & PoE Port Power-Cycle",
  summaryRo:
    "Diagnostic pentru camere IP Hikvision/Dahua care afișează „No Video / Offline” pe NVR, verificare iluminare IR, test conectivitate IP/RTSP și repornire port PoE.",
  summaryEn:
    "Troubleshoot Hikvision/Dahua IP cameras showing 'No Video / Offline' on the NVR, inspect IR/PoE status, test IP/RTSP reachability, and power-cycle the PoE switch port.",
  deflectionCount: 15,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Verifică amploarea problemei pe NVR / iVMS-4200 (o singură cameră sau toate)",
        en: "Determine scope on NVR / iVMS-4200 (single camera vs. all channels)",
      },
      instruction: {
        ro: "Verifică pe monitorul NVR din camera serverelor sau în aplicația iVMS-4200 dacă mesajul „No Video / Offline” apare pe o singură cameră (ex: Rampă Depozit 2) sau pe toate camerele conectate la același switch PoE.",
        en: "Check the NVR monitor or iVMS-4200 client to see if 'No Video / Offline' affects a single camera (e.g., Warehouse Dock 2) or all cameras on the same PoE switch.",
      },
      question: {
        ro: "Este offline o singură cameră (restul camerelor funcționează normal)?",
        en: "Is only a single camera offline (while other cameras record normally)?",
      },
      yesLabel: { ro: "Da, o singură cameră", en: "Yes, single camera" },
      noLabel: { ro: "Nu, toate camerele / NVR-ul picat", en: "No, multiple cameras / NVR down" },
      yesNextStepId: "step-2-single-cam",
      noNextStepId: "step-2-nvr-switch",
    },
    {
      id: "step-2-nvr-switch",
      title: {
        ro: "Verifică alimentarea UPS a switch-ului PoE și a unității NVR",
        en: "Verify UPS power to the PoE switch and NVR appliance",
      },
      instruction: {
        ro: "Verifică dacă switch-ul PoE CCTV și NVR-ul sunt alimentate, LED-urile PoE nu clipesc portocaliu (suprasarcină buget PoE) și uplink-ul dintre switch-ul PoE și NVR are link activ.",
        en: "Confirm the CCTV PoE switch and NVR have power, PoE budget LEDs are not amber/fault, and the uplink cable between the PoE switch and NVR has link.",
      },
      question: {
        ro: "După verificarea alimentării / uplink-ului, canalele NVR au revenit online?",
        en: "Did the NVR channels come back online after checking power / uplink?",
      },
      yesLabel: { ro: "Da, NVR-ul a revenit", en: "Yes, NVR recovered" },
      noLabel: { ro: "Nu, NVR / switch PoE nefuncțional", en: "No, NVR / PoE switch fault" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-single-cam",
      title: {
        ro: "Testează IP-ul camerei și portul RTSP (554) din rețeaua de management CCTV",
        en: "Ping camera IP & test RTSP port (554) on the CCTV VLAN",
      },
      instruction: {
        ro: "Rulează comanda PowerShell de mai jos folosind IP-ul camerei din inventarul IT (ex: `10.10.50.24`) pentru a verifica dacă camera răspunde la rețea dar fluxul RTSP este blocat.",
        en: "Run the PowerShell check below using the camera's IP from the Asset Registry (e.g., `10.10.50.24`) to determine if the camera is reachable on the network or completely powered off.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică ping și portul video RTSP (554) al camerei",
          en: "Test ping and RTSP video port (554) on the IP camera",
        },
        code: `Test-NetConnection -ComputerName 10.10.50.24 -Port 554\nTest-NetConnection -ComputerName 10.10.50.24 -Port 80`,
      },
      question: {
        ro: "Camera NU răspunde deloc la ping / port 554 (necesită Power-Cycle PoE)?",
        en: "Is the camera completely unreachable on ping / port 554 (needs PoE Power-Cycle)?",
      },
      yesLabel: { ro: "Da, necesită Power-Cycle PoE", en: "Yes, power-cycle PoE port" },
      noLabel: { ro: "Nu, răspunde la ping dar NVR dă eroare", en: "No, pings OK but NVR errors" },
      yesNextStepId: "step-3-poe-cycle",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-3-poe-cycle",
      title: {
        ro: "Efectuează Power-Cycle pe portul switch-ului PoE (repornire cameră)",
        en: "Power-cycle the PoE switch port to reboot the camera",
      },
      instruction: {
        ro: "Identifică portul camerei pe switch-ul PoE (etichetat conform registrului IT). Fie scoate și reconectează cablul patch RJ45 după 15 secunde, fie execută comanda de bounce PoE pe switch-ul administrat, apoi așteaptă 60 de secunde pentru boot-ul camerei.",
        en: "Locate the labeled camera port on the PoE switch. Either unplug and re-seat the RJ45 patch cord after 15 seconds, or bounce PoE via the managed switch CLI, then wait 60 seconds for camera boot.",
      },
      command: {
        shell: "RouterOS / CLI",
        label: {
          ro: "Exemplu bounce port PoE (Cisco / MikroTik CRS)",
          en: "Example PoE port bounce (Cisco / MikroTik CRS)",
        },
        code: `# Cisco Switch:\nconf t\ninterface Gi1/0/14\n power inline never\n ! wait 10 seconds\n power inline auto\nend\n\n# MikroTik CRS:\n/interface ethernet poe set ether14 poe-out=off\n:delay 10s\n/interface ethernet poe set ether14 poe-out=auto-on`,
      },
      safetyNote: {
        ro: "Pentru camerele exterioare (Curte / Rampă), dacă portul PoE nu aprinde LED-ul de alimentare după reconectare, verificați dacă nu există infiltrații de apă în doza de conexiuni.",
        en: "For outdoor cameras (Yard / Loading Dock), if the PoE LED stays off after re-seating, suspect water ingress in the outdoor junction box or a damaged RJ45 connector.",
      },
      question: {
        ro: "Imaginea camerei a reapărut pe NVR după Power-Cycle PoE?",
        en: "Did the camera video feed return on the NVR after the PoE power-cycle?",
      },
      yesLabel: { ro: "Da, camera este online", en: "Yes, camera is back online" },
      noLabel: { ro: "Nu, tot offline (cablu/cameră defectă)", en: "No, still offline (cable/hardware fault)" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: { ro: "Cameră CCTV online și înregistrează", en: "CCTV Camera Online & Recording" },
      instruction: {
        ro: "Fluxul video a fost restabilit pe NVR. Apasă „Problema a fost rezolvată”.",
        en: "The video feed has been restored on the NVR. Click 'Issue Resolved' below.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare către Infrastructură (CCTV / Rețea)", en: "Escalate to Infrastructure (CCTV / Network)" },
      instruction: {
        ro: "Camera necesită verificare fizică a cablului UTP/mufei RJ45, reconfigurare parolă ONVIF pe NVR sau înlocuire hardware. Escalează tichetul cu rezultatul testelor PoE.",
        en: "The camera needs physical UTP/RJ45 inspection, NVR ONVIF credential sync, or hardware replacement. Escalate now with your PoE test results.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
