import type { PrismaClient } from "@prisma/client";
import { calculateSlaDueAt } from "../../src/lib/tickets/sla";
import type { TicketPriority } from "../../src/types/domain";

export async function seedTickets(
  prisma: PrismaClient,
  users: { admin: { id: string }; tech: { id: string }; employee: { id: string } },
  assetsByTag: Record<string, { id: string }>
) {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 60 * 60 * 1000);

  const sampleTickets: Array<{
    ticketNumber: string;
    title: string;
    description: string;
    category: string;
    priority: TicketPriority;
    status: string;
    location: string;
    requesterId: string;
    assigneeId: string;
    assetTag?: string;
    createdAt: Date;
    resolvedAt?: Date | null;
    troubleshootingLogJson?: string | null;
    comments: Array<{ authorId: string; body: string; isInternal: boolean }>;
    extraActivities?: Array<{
      actorId: string;
      actionType: string;
      oldValue: string | null;
      newValue: string | null;
    }>;
  }> = [
    {
      ticketNumber: "MRV-2026-0001",
      title: "Datecs FP700 nu comunică cu DUDE după mutarea cablului USB",
      description:
        "La casieria HQ Rădăuți, după curățenia de dimineață, cablul USB a fost mutat în alt port și aplicația POS afișează 'DUDE: Cannot open COM4'.",
      category: "DATECS_PRINTERS",
      priority: "CRITICAL",
      status: "IN_PROGRESS",
      location: "HQ_RADAUTI",
      requesterId: users.employee.id,
      assigneeId: users.tech.id,
      assetTag: "MRV-DTC-001",
      createdAt: hoursAgo(1.2),
      troubleshootingLogJson: JSON.stringify({
        playbookSlug: "datecs-dude-com-port",
        playbookTitleRo: "Imprimante Fiscale Datecs — Eroare DUDE & Nepotrivire Port COM",
        playbookTitleEn: "Datecs Fiscal Printers — DUDE Communication Failure & COM Port Mismatch",
        category: "DATECS_PRINTERS",
        startedAt: hoursAgo(1.4).toISOString(),
        escalatedAt: hoursAgo(1.2).toISOString(),
        steps: [
          {
            stepId: "step-1",
            stepTitleRo: "Verifică starea casei/imprimantei Datecs",
            stepTitleEn: "Check Datecs fiscal unit state",
            answer: "YES",
            timestamp: hoursAgo(1.35).toISOString(),
          },
          {
            stepId: "step-2-com-port",
            stepTitleRo: "Identifică portul COM real alocat de Windows",
            stepTitleEn: "Identify the active Windows COM port",
            answer: "YES",
            timestamp: hoursAgo(1.28).toISOString(),
          },
        ],
      }),
      comments: [
        {
          authorId: users.tech.id,
          body: "Am preluat tichetul. Mă conectez remote în 5 minute să realiniez portul COM6 în configurarea DUDE.",
          isInternal: false,
        },
        {
          authorId: users.tech.id,
          body: "Notă internă: De verificat și fixarea portului COM în Device Manager -> Advanced pe stația casieriei.",
          isInternal: true,
        },
      ],
      extraActivities: [
        {
          actorId: users.employee.id,
          actionType: "ESCALATED",
          oldValue: null,
          newValue: "datecs-dude-com-port",
        },
        {
          actorId: users.tech.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "IN_PROGRESS",
        },
      ],
    },
    {
      ticketNumber: "MRV-2026-0002",
      title: "Blocare endpoint API ANAF e-Factura din rețeaua Contabilitate",
      description:
        "Încărcarea facturilor XML în SPV/e-Factura returnează timeout TLS pe portul 443. Test-NetConnection api.anaf.ro eșuează din VLAN 10.",
      category: "FIREWALLS",
      priority: "HIGH",
      status: "IN_PROGRESS",
      location: "HQ_RADAUTI",
      requesterId: users.employee.id,
      assigneeId: users.admin.id,
      assetTag: "MRV-FW-001",
      createdAt: hoursAgo(2.5),
      comments: [
        {
          authorId: users.admin.id,
          body: "Verific politica SSL Inspection pe FortiGate 100F pentru domeniul api.anaf.ro.",
          isInternal: false,
        },
      ],
      extraActivities: [
        {
          actorId: users.admin.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "IN_PROGRESS",
        },
      ],
    },
    {
      ticketNumber: "MRV-2026-0003",
      title: "Camera Rampă Depozit 2 apare Offline (No Video) pe NVR",
      description:
        "După ploaia de aseară, camera ColorVu de pe Rampa 2 nu mai transmite imagine pe NVR. Restul celor 23 de camere funcționează normal.",
      category: "VIDEO_CAMERAS",
      priority: "HIGH",
      status: "NEW",
      location: "WAREHOUSE",
      requesterId: users.employee.id,
      assigneeId: users.admin.id,
      assetTag: "MRV-CAM-002",
      createdAt: hoursAgo(3),
      comments: [],
    },
    {
      ticketNumber: "MRV-2026-0004",
      title: "Imprimanta Zebra AWB Depozit tipărește etichete decalate",
      description:
        "După schimbarea rolei de etichete 100x150mm, imprimanta scoate câte o etichetă albă între fiecare AWB.",
      category: "OFFICE_PRINTERS",
      priority: "MEDIUM",
      status: "WAITING_ON_USER",
      location: "WAREHOUSE",
      requesterId: users.employee.id,
      assigneeId: users.tech.id,
      assetTag: "MRV-PRT-002",
      createdAt: hoursAgo(10),
      comments: [
        {
          authorId: users.tech.id,
          body: "Vă rog să rulați calibrarea senzorului (țineți apăsat Pause + Cancel 2 secunde) și să îmi confirmați dacă alinierea revine.",
          isInternal: false,
        },
      ],
      extraActivities: [
        {
          actorId: users.tech.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "WAITING_ON_USER",
        },
      ],
    },
    {
      ticketNumber: "MRV-2026-0005",
      title: "PC Recepție Depozit nu trece de POST (ecran negru + 3 beep-uri)",
      description:
        "Unitatea HP ProDesk 400 G9 din depozit pornește ventilatoarele dar ecranul rămâne negru și LED-ul Power clipește roșu.",
      category: "PCS",
      priority: "HIGH",
      status: "IN_PROGRESS",
      location: "WAREHOUSE",
      requesterId: users.employee.id,
      assigneeId: users.tech.id,
      assetTag: "MRV-PC-002",
      createdAt: hoursAgo(5),
      comments: [
        {
          authorId: users.tech.id,
          body: "Am adus unitatea în atelierul IT. Testez modulul RAM DDR4 și sursa.",
          isInternal: true,
        },
      ],
      extraActivities: [
        {
          actorId: users.tech.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "IN_PROGRESS",
        },
      ],
    },
    {
      ticketNumber: "MRV-2026-0006",
      title: "Laptop ThinkPad T14 pierde monitoarele din docking station USB-C",
      description:
        "De 2-3 ori pe zi, cele două monitoare conectate la ThinkPad USB-C Dock se sting pentru 5 secunde, iar rețeaua LAN trece pe Wi-Fi.",
      category: "LAPTOPS",
      priority: "MEDIUM",
      status: "NEW",
      location: "HQ_RADAUTI",
      requesterId: users.employee.id,
      assigneeId: users.tech.id,
      assetTag: "MRV-LAP-001",
      createdAt: hoursAgo(6),
      comments: [],
    },
    {
      ticketNumber: "MRV-2026-0007",
      title: "Alertă preventivă S.M.A.R.T. pe Bay 4 — Synology NAS Central",
      description:
        "DSM a trimis notificare de sectoare realocate (Reallocated Sector Count = 12) pe discul din Bay 4. Matricea RAID 6 este încă Healthy, dar discul trebuie planificat pentru înlocuire.",
      category: "DATA_STORAGE",
      priority: "MEDIUM",
      status: "NEW",
      location: "HQ_RADAUTI",
      requesterId: users.admin.id,
      assigneeId: users.admin.id,
      assetTag: "MRV-NAS-001",
      createdAt: hoursAgo(14),
      comments: [],
    },
    {
      ticketNumber: "MRV-2026-0008",
      title: "Latență ridicată SQL Server ERP la generarea rapoartelor lunare",
      description:
        "Exportul balanței de stocuri din ERP durează peste 4 minute. Posibil index fragmentat sau backup simultan pe Dell PowerEdge R750.",
      category: "SERVERS",
      priority: "HIGH",
      status: "RESOLVED",
      location: "HQ_RADAUTI",
      requesterId: users.employee.id,
      assigneeId: users.admin.id,
      assetTag: "MRV-SRV-001",
      createdAt: hoursAgo(30),
      resolvedAt: hoursAgo(26),
      comments: [
        {
          authorId: users.admin.id,
          body: "Am reprogramat job-ul SQL Backup în afara orelor de vârf (02:00) și am rulat rebuild pe indecșii tabelului Stocuri. Timpul de export a scăzut la 14 secunde.",
          isInternal: false,
        },
      ],
      extraActivities: [
        {
          actorId: users.admin.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "IN_PROGRESS",
        },
        {
          actorId: users.admin.id,
          actionType: "STATUS_CHANGED",
          oldValue: "IN_PROGRESS",
          newValue: "RESOLVED",
        },
      ],
    },
    {
      ticketNumber: "MRV-2026-0009",
      title: "Unitatea de rețea S:\\Contabilitate inaccesibilă după schimbarea parolei",
      description:
        "După actualizarea parolei de Windows, folderul partajat S: cere repetat credențiale și afișează Access Denied.",
      category: "NETWORKS",
      priority: "LOW",
      status: "RESOLVED",
      location: "HQ_RADAUTI",
      requesterId: users.employee.id,
      assigneeId: users.admin.id,
      assetTag: "MRV-NET-001",
      createdAt: hoursAgo(48),
      resolvedAt: hoursAgo(45),
      comments: [
        {
          authorId: users.admin.id,
          body: "S-au șters credențialele vechi din Windows Credential Manager și s-a remapat unitatea S:.",
          isInternal: false,
        },
      ],
      extraActivities: [
        {
          actorId: users.admin.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "RESOLVED",
        },
      ],
    },
    {
      ticketNumber: "MRV-2026-0010",
      title: "Failover WAN1 -> WAN2 observat 4 minute pe MikroTik HQ",
      description:
        "Monitorizarea a înregistrat o întrerupere scurtă pe fibra DIGI (WAN1). Traficul a comutat automat pe Orange Business (WAN2) și a revenit.",
      category: "ROUTERS",
      priority: "LOW",
      status: "CLOSED",
      location: "HQ_RADAUTI",
      requesterId: users.admin.id,
      assigneeId: users.admin.id,
      assetTag: "MRV-RTR-001",
      createdAt: hoursAgo(72),
      resolvedAt: hoursAgo(70),
      comments: [
        {
          authorId: users.admin.id,
          body: "Confirmat mentenanță programată DIGI în zona Rădăuți. Failover-ul a funcționat conform SLA.",
          isInternal: false,
        },
      ],
      extraActivities: [
        {
          actorId: users.admin.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "CLOSED",
        },
      ],
    },
    {
      ticketNumber: "MRV-2026-0011",
      title: "Datecs FP800 Centru Service — actualizare certificat ANAF & test DUDE",
      description:
        "Solicitare verificare preventivă comunicare DUDE și export jurnal electronic lunar pe imprimanta fiscală din Centrul Service.",
      category: "DATECS_PRINTERS",
      priority: "MEDIUM",
      status: "NEW",
      location: "SERVICE_CENTER",
      requesterId: users.employee.id,
      assigneeId: users.tech.id,
      assetTag: "MRV-DTC-002",
      createdAt: hoursAgo(8),
      comments: [],
    },
    {
      ticketNumber: "MRV-2026-0012",
      title: "HP LaserJet M404dn Birou Facturare apare Offline în Windows",
      description:
        "Trei documente PDF rămân blocate în coada de tipărire cu status 'Printing - Error'.",
      category: "OFFICE_PRINTERS",
      priority: "MEDIUM",
      status: "RESOLVED",
      location: "HQ_RADAUTI",
      requesterId: users.employee.id,
      assigneeId: users.tech.id,
      assetTag: "MRV-PRT-001",
      createdAt: hoursAgo(22),
      resolvedAt: hoursAgo(20),
      comments: [
        {
          authorId: users.tech.id,
          body: "Am schimbat portul din WSD în Standard TCP/IP (192.168.10.51) și am resetat Print Spooler.",
          isInternal: false,
        },
      ],
      extraActivities: [
        {
          actorId: users.tech.id,
          actionType: "STATUS_CHANGED",
          oldValue: "NEW",
          newValue: "RESOLVED",
        },
      ],
    },
  ];

  for (const t of sampleTickets) {
    const existing = await prisma.ticket.findUnique({
      where: { ticketNumber: t.ticketNumber },
    });
    if (existing) continue;

    const slaDueAt = calculateSlaDueAt(t.priority, t.createdAt);

    const created = await prisma.ticket.create({
      data: {
        ticketNumber: t.ticketNumber,
        title: t.title,
        description: t.description,
        category: t.category,
        priority: t.priority,
        status: t.status,
        location: t.location,
        requesterId: t.requesterId,
        assigneeId: t.assigneeId,
        assetId: t.assetTag ? assetsByTag[t.assetTag]?.id ?? null : null,
        slaDueAt,
        troubleshootingLogJson: t.troubleshootingLogJson ?? null,
        createdAt: t.createdAt,
        resolvedAt: t.resolvedAt ?? null,
      },
    });

    await prisma.ticketActivity.create({
      data: {
        ticketId: created.id,
        actorId: t.requesterId,
        actionType: "CREATED",
        oldValue: null,
        newValue: t.ticketNumber,
        createdAt: t.createdAt,
      },
    });

    await prisma.ticketActivity.create({
      data: {
        ticketId: created.id,
        actorId: t.requesterId,
        actionType: "ASSIGNED",
        oldValue: null,
        newValue: t.assigneeId === users.tech.id ? "Mihai Ionescu (Field Support)" : "Andrei Popescu (Infrastructure)",
        createdAt: new Date(t.createdAt.getTime() + 1000),
      },
    });

    if (t.extraActivities) {
      let offset = 60_000;
      for (const act of t.extraActivities) {
        await prisma.ticketActivity.create({
          data: {
            ticketId: created.id,
            actorId: act.actorId,
            actionType: act.actionType,
            oldValue: act.oldValue,
            newValue: act.newValue,
            createdAt: new Date(t.createdAt.getTime() + offset),
          },
        });
        offset += 60_000;
      }
    }

    let commentOffset = 120_000;
    for (const c of t.comments) {
      await prisma.ticketComment.create({
        data: {
          ticketId: created.id,
          authorId: c.authorId,
          body: c.body,
          isInternal: c.isInternal,
          createdAt: new Date(t.createdAt.getTime() + commentOffset),
        },
      });
      await prisma.ticketActivity.create({
        data: {
          ticketId: created.id,
          actorId: c.authorId,
          actionType: "COMMENT_ADDED",
          oldValue: null,
          newValue: c.isInternal ? "Internal IT note" : "Public reply",
          createdAt: new Date(t.createdAt.getTime() + commentOffset + 500),
        },
      });
      commentOffset += 120_000;
    }
  }
}
