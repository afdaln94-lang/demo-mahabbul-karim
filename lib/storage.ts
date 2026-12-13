import {
  DEMO_AGENT,
  KNOWN_DEMO_AGENTS,
  LeadRecord,
} from "./mockData";

const REFERRAL_STORAGE_KEY = "mk_travel_referral_v1";
const LEADS_STORAGE_KEY = "mk_travel_demo_leads_v1";
const CLICKS_STORAGE_KEY = "mk_travel_referral_clicks_v1";
const AGENT_SESSION_KEY = "mk_travel_demo_agent_logged_in_v1";

const REFERRAL_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 hari

export interface StoredReferral {
  code: string;
  agentName: string;
  capturedAt: number;
  expiresAt: number;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function normalizeReferralCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 32);
}

export function resolveAgentDisplayName(code: string): string {
  const normalized = normalizeReferralCode(code);
  if (!normalized) return "";
  return KNOWN_DEMO_AGENTS[normalized] ?? normalized;
}

export function saveReferralCode(rawCode: string): StoredReferral | null {
  if (!isBrowser()) return null;
  const code = normalizeReferralCode(rawCode);
  if (!code) return null;

  const now = Date.now();
  const payload: StoredReferral = {
    code,
    agentName: resolveAgentDisplayName(code),
    capturedAt: now,
    expiresAt: now + REFERRAL_TTL_MS,
  };

  try {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Abaikan error kuota/private mode di mode demo
  }
  return payload;
}

export function getActiveReferral(): StoredReferral | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(REFERRAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredReferral;
    if (!parsed.code || !parsed.expiresAt) return null;
    if (Date.now() > parsed.expiresAt) {
      window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveReferral(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // noop
  }
}

export function incrementReferralClick(rawCode: string): number {
  if (!isBrowser()) return 0;
  const code = normalizeReferralCode(rawCode);
  if (!code) return 0;

  try {
    const raw = window.localStorage.getItem(CLICKS_STORAGE_KEY);
    const map: Record<string, number> = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const nextCount = (map[code] ?? 0) + 1;
    map[code] = nextCount;
    window.localStorage.setItem(CLICKS_STORAGE_KEY, JSON.stringify(map));
    return nextCount;
  } catch {
    return 0;
  }
}

export function getExtraReferralClicks(code: string = DEMO_AGENT.code): number {
  if (!isBrowser()) return 0;
  const normalized = normalizeReferralCode(code);
  try {
    const raw = window.localStorage.getItem(CLICKS_STORAGE_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw) as Record<string, number>;
    return map[normalized] ?? 0;
  } catch {
    return 0;
  }
}

export function getLocalDemoLeads(): LeadRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(LEADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LeadRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendLocalDemoLead(lead: LeadRecord): LeadRecord[] {
  if (!isBrowser()) return [lead];
  const existing = getLocalDemoLeads();
  const next = [lead, ...existing];
  try {
    window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // noop
  }
  return next;
}

export function generateBookingCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `MK-2027-${randomDigits}`;
}

export function getDemoAgentLoggedIn(): boolean {
  if (!isBrowser()) return false;
  try {
    return window.localStorage.getItem(AGENT_SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

export function setDemoAgentLoggedIn(loggedIn: boolean): void {
  if (!isBrowser()) return;
  try {
    if (loggedIn) {
      window.localStorage.setItem(AGENT_SESSION_KEY, "true");
    } else {
      window.localStorage.removeItem(AGENT_SESSION_KEY);
    }
  } catch {
    // noop
  }
}

export function resetAllDemoStorage(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(LEADS_STORAGE_KEY);
    window.localStorage.removeItem(CLICKS_STORAGE_KEY);
    window.localStorage.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // noop
  }
}
