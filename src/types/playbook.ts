export interface LocalizedText {
  ro: string;
  en: string;
}

export interface PlaybookCommand {
  shell: "PowerShell" | "CMD" | "Bash" | "RouterOS / CLI" | "DUDE / Config";
  code: string;
  label: LocalizedText;
}

export interface PlaybookStep {
  id: string;
  title: LocalizedText;
  instruction: LocalizedText;
  command?: PlaybookCommand;
  safetyNote?: LocalizedText;
  question?: LocalizedText;
  yesLabel?: LocalizedText;
  noLabel?: LocalizedText;
  yesNextStepId?: string | null;
  noNextStepId?: string | null;
  isTerminal?: boolean;
  outcome?: "RESOLVED" | "ESCALATE";
}

export interface TroubleshootingLogEntry {
  stepId: string;
  stepTitleRo: string;
  stepTitleEn: string;
  answer: "YES" | "NO" | "COMPLETED";
  timestamp: string;
}

export interface TroubleshootingLogPayload {
  playbookSlug: string;
  playbookTitleRo: string;
  playbookTitleEn: string;
  category: string;
  startedAt: string;
  escalatedAt: string;
  steps: TroubleshootingLogEntry[];
}
