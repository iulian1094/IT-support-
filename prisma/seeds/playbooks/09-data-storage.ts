import type { PlaybookSeedInput } from "./01-laptops";

export const dataStoragePlaybook: PlaybookSeedInput = {
  category: "DATA_STORAGE",
  slug: "storage-smb-raid-degraded",
  titleRo: "Stocare Date (NAS / SAN) — Permisiuni SMB Respinse & Alertă RAID Degraded",
  titleEn: "Data Storage (NAS / SAN) — SMB Permission Denied & RAID Degraded Drive Alert",
  summaryRo:
    "Diagnostic pentru erori „Access Denied” pe folderele partajate Synology/QNAP NAS și procedură sigură de reacție la alerte de disc defect / RAID Degraded.",
  summaryEn:
    "Resolve 'Access Denied' errors on Synology/QNAP NAS SMB shares and follow safe triage procedures for degraded RAID volume / failed drive alerts.",
  deflectionCount: 8,
  steps: [
    {
      id: "step-1",
      title: {
        ro: "Stabilește natura incidentului: Permisiuni SMB sau Alertă hardware RAID",
        en: "Classify the issue: SMB Permission Denied vs. RAID Degraded Alert",
      },
      instruction: {
        ro: "Verifică dacă utilizatorul primește mesajul „Access is Denied / You do not have permission” la accesarea unui folder partajat, SAU dacă NAS-ul (Synology RackStation / QNAP) emite beep-uri / alertă email „Storage Pool Degraded”.",
        en: "Determine whether a user receives 'Access is Denied' on a shared folder, OR whether the NAS (Synology RackStation / QNAP) is beeping / alerting 'Storage Pool Degraded'.",
      },
      question: {
        ro: "Este o alertă hardware de disc / RAID Degraded (LED portocaliu/roșu pe bay-ul NAS)?",
        en: "Is this a hardware drive / RAID Degraded alert (amber/red drive bay LED)?",
      },
      yesLabel: { ro: "Da, alertă RAID Degraded", en: "Yes, RAID Degraded alert" },
      noLabel: { ro: "Nu, eroare permisiuni SMB", en: "No, SMB permission denied" },
      yesNextStepId: "step-2-raid",
      noNextStepId: "step-2-smb",
    },
    {
      id: "step-2-smb",
      title: {
        ro: "Curăță credențialele Windows salvate (Credential Manager) și verifică grupurile AD",
        en: "Clear stale Windows SMB credentials & check Active Directory groups",
      },
      instruction: {
        ro: "Adesea, după schimbarea parolei Windows, Credential Manager păstrează o parolă veche pentru `nas-marelvi`. Rulează comenzile de mai jos pentru a verifica identitatea curentă și sesiunile SMB deschise.",
        en: "After a Windows password change, Credential Manager frequently caches stale credentials for `nas-marelvi`. Run the commands below to inspect your AD groups and open SMB connections.",
      },
      command: {
        shell: "CMD",
        label: {
          ro: "Verifică grupurile utilizatorului și credențialele salvate pentru NAS",
          en: "Check user AD groups and cached NAS credentials",
        },
        code: `whoami /groups | findstr /I "Marelvi"\ncmdkey /list | findstr /I "nas"\nnet use`,
      },
      question: {
        ro: "După actualizarea credențialelor din Windows Credential Manager și reconectare, folderul se deschide?",
        en: "After updating Windows Credential Manager and reconnecting, does the share open?",
      },
      yesLabel: { ro: "Da, acces SMB restabilit", en: "Yes, SMB access restored" },
      noLabel: { ro: "Nu, tot apare Access Denied", en: "No, still Access Denied" },
      yesNextStepId: "step-resolved",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-2-raid",
      title: {
        ro: "Verifică starea discului defect și backup-ul recent (NU scoate discuri sănătoase!)",
        en: "Identify failed drive bay & verify latest backup (DO NOT pull healthy drives!)",
      },
      instruction: {
        ro: "1. Conectează-te la interfața web NAS (DSM Storage Manager) sau verifică prin SSH starea matricii `mdadm`.\n2. Notează numărul exact al bay-ului cu status `Crashed / Critical` și codul S.M.A.R.T.\n3. Confirmă că ultimul job Hyper Backup / Offsite a rulat cu succes înainte de orice înlocuire fizică.",
        en: "1. Sign in to the NAS web UI (DSM Storage Manager) or inspect `mdadm` via SSH.\n2. Record the exact bay number showing `Crashed / Critical` and its S.M.A.R.T. status.\n3. Verify the latest Hyper Backup / Offsite backup completed before physical disk replacement.",
      },
      command: {
        shell: "Bash",
        label: {
          ro: "Inspectează matricea RAID și discurile pe NAS (SSH Admin)",
          en: "Inspect RAID array state and drives via NAS SSH (Admin)",
        },
        code: `cat /proc/mdstat\nsudo mdadm --detail /dev/md2 | grep -E "State|Active Devices|Failed Devices|spare"`,
      },
      safetyNote: {
        ro: "PERICOL PIERDERE DATE: Nu scoate niciodată un hard disk din NAS fără confirmarea numărului de bay în Storage Manager și nu reporni NAS-ul repetat în stare RAID Degraded!",
        en: "DATA LOSS WARNING: Never pull a drive from the NAS without confirming the exact bay number in Storage Manager, and avoid repeated reboots while RAID is degraded!",
      },
      question: {
        ro: "Există un disc Hot Spare activ care a început deja reconstrucția automată (Rebuilding) fără erori pe alte discuri?",
        en: "Did an active Hot Spare automatically start rebuilding cleanly with all other drives Healthy?",
      },
      yesLabel: { ro: "Da, Hot Spare în reconstrucție", en: "Yes, Hot Spare rebuilding" },
      noLabel: { ro: "Nu, necesită disc nou de înlocuire", en: "No, replacement drive needed" },
      yesNextStepId: "step-3-raid-monitor",
      noNextStepId: "step-escalate",
    },
    {
      id: "step-3-raid-monitor",
      title: {
        ro: "Monitorizează reconstrucția RAID și pregătește înlocuirea discului defect",
        en: "Monitor RAID rebuild progress & schedule failed drive swap",
      },
      instruction: {
        ro: "Volumul rămâne online în timpul reconstrucției, dar performanța poate fi ușor redusă. Escalează totuși un tichet către Infrastructură pentru comandarea/înlocuirea discului defect din bay-ul afectat.",
        en: "The volume stays online during rebuild, though I/O may be slightly slower. Escalate a ticket to Infrastructure to replace the failed drive and restore Hot Spare redundancy.",
      },
      question: {
        ro: "Vrei să deschizi acum tichetul de înlocuire disc către Infrastructură?",
        en: "Would you like to open the replacement drive ticket for Infrastructure now?",
      },
      yesLabel: { ro: "Da, deschide tichet", en: "Yes, open ticket" },
      noLabel: { ro: "Nu, doar monitorizez", en: "No, monitoring only" },
      yesNextStepId: "step-escalate",
      noNextStepId: "step-resolved",
    },
    {
      id: "step-resolved",
      title: { ro: "Stocare verificată / Acces restabilit", en: "Storage Verified / Access Restored" },
      instruction: {
        ro: "Accesul SMB sau verificarea stării NAS a fost finalizată. Apasă „Problema a fost rezolvată”.",
        en: "SMB access or NAS health check is complete. Click 'Issue Resolved' below.",
      },
      isTerminal: true,
      outcome: "RESOLVED",
    },
    {
      id: "step-escalate",
      title: { ro: "Escaladare către Infrastructură (NAS / SAN)", en: "Escalate to Infrastructure (NAS / SAN)" },
      instruction: {
        ro: "Echipa de Infrastructură va ajusta permisiunile ACL/AD sau va înlocui discul defect din matricea RAID. Escalează tichetul cu detaliile colectate.",
        en: "Infrastructure will adjust ACL/AD permissions or replace the failed RAID drive. Escalate now with your collected diagnostics.",
      },
      isTerminal: true,
      outcome: "ESCALATE",
    },
  ],
};
