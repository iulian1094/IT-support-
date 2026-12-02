export const USER_ROLES = ["EMPLOYEE", "TECHNICIAN", "ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const IT_CATEGORIES = [
  "LAPTOPS",
  "PCS",
  "OFFICE_PRINTERS",
  "DATECS_PRINTERS",
  "NETWORKS",
  "ROUTERS",
  "FIREWALLS",
  "SERVERS",
  "DATA_STORAGE",
  "VIDEO_CAMERAS",
] as const;
export type ItCategory = (typeof IT_CATEGORIES)[number];

export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export const TICKET_STATUSES = [
  "NEW",
  "IN_PROGRESS",
  "WAITING_ON_USER",
  "RESOLVED",
  "CLOSED",
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const MARELVI_LOCATIONS = [
  "HQ_RADAUTI",
  "WAREHOUSE",
  "SERVICE_CENTER",
  "REMOTE",
] as const;
export type MarelviLocation = (typeof MARELVI_LOCATIONS)[number];

export const ASSET_STATUSES = [
  "ACTIVE",
  "IN_REPAIR",
  "SPARE",
  "RETIRED",
] as const;
export type AssetStatus = (typeof ASSET_STATUSES)[number];

export const TICKET_ACTIVITY_TYPES = [
  "CREATED",
  "STATUS_CHANGED",
  "ASSIGNED",
  "PRIORITY_CHANGED",
  "COMMENT_ADDED",
  "ESCALATED",
] as const;
export type TicketActivityType = (typeof TICKET_ACTIVITY_TYPES)[number];

export interface SessionUser {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
}
