import type { PlaybookStep } from "../../../src/types/playbook";

export interface PlaybookSeedInput {
  category: string;
  slug: string;
  titleRo: string;
  titleEn: string;
  summaryRo: string;
  summaryEn: string;
  deflectionCount: number;
  steps: PlaybookStep[];
}

export const laptopsPlaybook: PlaybookSeedInput = {
  category: "LAPTOPS",
  slug: "laptops-wifi-docking",
  titleRo: "Laptopuri — Deconectări Wi-Fi și Stație de Andocare (USB-C / Thunderbolt)",
  titleEn: "Laptops — Wi-Fi & USB-C / Thunderbolt Docking Station Disconnects",
  summaryRo:
    "Diagnostic ghidat pentru laptopuri Lenovo ThinkPad / Dell Latitude care pierd conexiunea Wi-Fi sau monitoarele/perifericele conectate prin docking station USB-C.",
  summaryEn:
    "Guided troubleshooting for Lenovo ThinkPad / Dell Latitude laptops experiencing Wi-Fi drops or USB-C/Thunderbolt docking station disconnects.",
  deflectionCount: 18,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Verifică tipul simptomului și alimentarea docking station-ului",
        en: "Identify symptom type & check docking station power",
      },
      instruction: {
        ro: "Verifică dacă LED-ul de alimentare de pe stația de andocare (dock) este aprins continuu și dacă cablul USB-C/Thunderbolt este introdus ferm în portul cu simbolul fulger (Thunderbolt) sau DisplayPort al laptopului.",
        en: "Confirm the docking station power LED is solid and the USB-C/Thunderbolt cable is firmly seated in the laptop's Thunderbolt/DisplayPort-capable USB-C port.",
      },
      safetyNote: {
        ro: "Nu folosi încărcătoare neoriginale sub 65W pentru stațiile de andocare — alimentarea insuficientă provoacă deconectări aleatorii ale porturilor USB și Ethernet.",
        en: "Do not use third-party chargers rated below 65W with docking stations — insufficient power causes random USB and Ethernet dropouts.",
      },
      question: {
        ro: "Problema afectează stația de andocare (monitoare/USB/LAN), sau este strict o problemă de Wi-Fi?",
        en: "Does the issue affect the docking station (monitors/USB/LAN), or is it strictly Wi-Fi?",
      },
      yesLabel: { ro: "Stație de andocare (Dock)", en: "Docking Station issue" },
      noLabel: { ro: "Doar conexiunea Wi-Fi", en: "Wi-Fi only issue" },
      yesNextStepId: "step-2-dock",
      noNextStepId: "step-2-wifi",
    },
    {
      id: "step-2-dock",
      title: {
        ro: "Efectuează Power-Cycle complet pe Docking Station",
        en: "Perform a full Power-Cycle on the Docking Station",
      },
      instruction: {
        ro: "1. Deconectează cablul USB-C de la laptop.\n2. Scoate alimentarea (220V) din stația de andocare.\n3. Așteaptă 30 de secunde (apasă butonul de pornire al dock-ului timp de 5 secunde pentru a descărca condensatorii).\n4. Reconectează alimentarea dock-ului, apoi cablul USB-C la laptop.",
        en: "1. Unplug the USB-C cable from the laptop.\n2. Disconnect the AC power adapter from the docking station.\n3. Wait 30 seconds (hold the dock power button for 5 seconds to drain residual power).\n4. Reconnect AC power first, then plug USB-C back into the laptop.",
      },
      question: {
        ro: "Monitoarele și perifericele din docking station au revenit la normal?",
        en: "Have the monitors and peripherals on the docking station recovered?",
      },
      yesLabel: { ro: "Da, funcționează normal", en: "Yes, working normally" },
      noLabel: { ro: "Nu, tot se deconectează", en: "No, still disconnecting" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-3-dock-power",
    },
    {
      id: "step-3-dock-power",
      title: {
        ro: "Dezactivează USB Selective Suspend & verifică porturile în PowerShell",
        en: "Inspect USB/Thunderbolt devices & disable USB power saving",
      },
      instruction: {
        ro: "Rulează comanda de mai jos în PowerShell (Administrator) pentru a identifica controllerele USB/Network în eroare și pentru a reporni adaptorul Ethernet din dock.",
        en: "Run the command below in an elevated PowerShell window to inspect errored USB/Network controllers and restart the dock's Ethernet adapter.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Verifică dispozitive USB/Dock și repornește adaptorul LAN din dock",
          en: "Check errored USB/Dock devices and restart dock Ethernet adapter",
        },
        code: `Get-PnpDevice -Status Error | Format-Table Class, FriendlyName, Status -AutoSize\nGet-NetAdapter | Where-Object { $_.InterfaceDescription -match "Realtek USB|DisplayLink|ThinkPad|Dell" } | Restart-NetAdapter`,
      },
      question: {
        ro: "După repornirea adaptorului, conexiunea dock-ului este stabilă?",
        en: "Is the docking station connection stable after restarting the adapter?",
      },
      yesLabel: { ro: "Da, este stabilă", en: "Yes, it is stable" },
      noLabel: { ro: "Nu, apar erori hardware", en: "No, errors persist" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-wifi",
      title: {
        ro: "Verifică profilul Wi-Fi Marelvi și resetează adaptorul wireless",
        en: "Verify Marelvi Wi-Fi profile & reset the wireless adapter",
      },
      instruction: {
        ro: "Asigură-te că modul Avion este dezactivat și că ești conectat la SSID-ul intern `MARELVI-CORP` (nu `MARELVI-GUEST`). Rulează comanda de mai jos pentru a inspecta semnalul și a reporni placa Wi-Fi.",
        en: "Ensure Airplane Mode is off and you are connecting to `MARELVI-CORP` (not `MARELVI-GUEST`). Run the command below to check signal quality and bounce the Wi-Fi adapter.",
      },
      command: {
        shell: "PowerShell",
        label: {
          ro: "Afișează semnalul Wi-Fi și repornește interfața wireless",
          en: "Show Wi-Fi signal stats and restart the wireless interface",
        },
        code: `netsh wlan show interfaces\nRestart-NetAdapter -Name "Wi-Fi" -Confirm:$false`,
      },
      question: {
        ro: "Laptopul s-a reconectat stabil la MARELVI-CORP cu semnal peste 60%?",
        en: "Did the laptop reconnect stably to MARELVI-CORP with signal above 60%?",
      },
      yesLabel: { ro: "Da, Wi-Fi funcționează", en: "Yes, Wi-Fi is working" },
      noLabel: { ro: "Nu, pică în continuare", en: "No, still dropping" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-3-wifi-stack",
    },
    {
      id: "step-3-wifi-stack",
      title: {
        ro: "Reînnoiește IP-ul și resetează stiva TCP/IP + DNS",
        en: "Renew DHCP lease & flush DNS / Winsock stack",
      },
      instruction: {
        ro: "Rulează comanda în Command Prompt (Administrator) pentru a elibera/reînnoi adresa IP și a curăța cache-ul DNS. Dacă nu își revine imediat, repornește laptopul.",
        en: "Run the following in an Administrator Command Prompt to release/renew the DHCP lease and clear the DNS cache. Reboot if prompted.",
      },
      command: {
        shell: "CMD",
        label: {
          ro: "Reînnoire DHCP și resetare DNS",
          en: "Renew DHCP lease and flush DNS cache",
        },
        code: `ipconfig /release && ipconfig /renew && ipconfig /flushdns`,
      },
      safetyNote: {
        ro: "Atenție: comanda va întrerupe pentru 5–10 secunde apelurile Teams sau sesiunile ERP active.",
        en: "Note: this command will briefly interrupt active Teams calls or ERP sessions for 5–10 seconds.",
      },
      question: {
        ro: "Conexiunea Wi-Fi și accesul la ERP/internet funcționează acum?",
        en: "Are Wi-Fi connectivity and ERP/internet access working now?",
      },
      yesLabel: { ro: "Da, rezolvat", en: "Yes, resolved" },
      noLabel: { ro: "Nu, necesită intervenție IT", en: "No, needs IT intervention" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-resolved",
      title: {
        ro: "Problemă rezolvată",
        en: "Issue Resolved",
      },
      instruction: {
        ro: "Conexiunea laptopului a fost restabilită. Apasă „Problema a fost rezolvată” pentru a înregistra rezolvarea autonomă.",
        en: "Your laptop connectivity has been restored. Click 'Issue Resolved' to record this self-service fix.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: {
        ro: "Escaladare către Field Support IT",
        en: "Escalate to Field Support IT",
      },
      instruction: {
        ro: "Este posibil ca firmware-ul stației de andocare sau driverul Intel/Realtek Wi-Fi să necesite actualizare cu drepturi de administrator, sau cablul USB-C să fie defect fizic. Escalează tichetul cu istoricul pașilor deja încercați.",
        en: "The docking station firmware or Intel/Realtek Wi-Fi driver may require an admin-level update, or the USB-C cable may be physically faulty. Escalate to create a pre-filled ticket with your attempted steps.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
