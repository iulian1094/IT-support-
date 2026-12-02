import { laptopsPlaybook, type PlaybookSeedInput } from "./01-laptops";
import { pcsPlaybook } from "./02-pcs";
import { officePrintersPlaybook } from "./03-office-printers";
import { datecsPrintersPlaybook } from "./04-datecs-printers";
import { networksPlaybook } from "./05-networks";
import { routersPlaybook } from "./06-routers";
import { firewallsPlaybook } from "./07-firewalls";
import { serversPlaybook } from "./08-servers";
import { dataStoragePlaybook } from "./09-data-storage";
import { videoCamerasPlaybook } from "./10-video-cameras";
import { ENDPOINT_PHASE3_PLAYBOOKS } from "../playbooks-phase3-endpoints";
import { PRINTERS_PHASE3_PLAYBOOKS } from "../playbooks-phase3-printers";
import { NETWORK_PHASE3_PLAYBOOKS } from "../playbooks-phase3-network";
import { INFRA_PHASE3_PLAYBOOKS } from "../playbooks-phase3-infra";

export const ALL_PLAYBOOKS: PlaybookSeedInput[] = [
  // Phase 1 Core (10 playbooks — 1 per category)
  laptopsPlaybook,
  pcsPlaybook,
  officePrintersPlaybook,
  datecsPrintersPlaybook,
  networksPlaybook,
  routersPlaybook,
  firewallsPlaybook,
  serversPlaybook,
  dataStoragePlaybook,
  videoCamerasPlaybook,
  // Phase 3 Expansion (+30 playbooks — 3 additional per category = 40 total)
  ...ENDPOINT_PHASE3_PLAYBOOKS,
  ...PRINTERS_PHASE3_PLAYBOOKS,
  ...NETWORK_PHASE3_PLAYBOOKS,
  ...INFRA_PHASE3_PLAYBOOKS,
];
