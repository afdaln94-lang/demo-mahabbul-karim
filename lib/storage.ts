const REFERRAL_STORAGE_KEY = "mk_travel_referral_v2";
const SESSION_CLICKED_PREFIX = "mk_travel_clicked_ref_";
const AGENT_SESSION_STORAGE_KEY = "mk_travel_agent_session_v2";

const REFERRAL_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 hari

export interface StoredReferral {
  agenId: string;
  code: string;
  agentName: string;
  capturedAt: number;
  expiresAt: number;
}

export interface StoredAgentSession {
  id: string;
  kode_agen: string;
  nama_lengkap: string;
  no_wa: string;
}

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

export function normalizeReferralCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 32);
}

export function saveVerifiedReferral(input: {
  agenId: string;
  code: string;
  agentName: string;
}): StoredReferral | null {
  if (!isBrowser()) return null;
  const code = normalizeReferralCode(input.code);
  if (!code) return null;

  const now = Date.now();
  const payload: StoredReferral = {
    agenId: input.agenId,
    code,
    agentName: input.agentName || code,
    capturedAt: now,
    expiresAt: now + REFERRAL_TTL_MS,
  };

  try {
    window.localStorage.setItem(REFERRAL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // noop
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

/**
 * Mencegah spam klik RPC increment_klik_agen: hanya mengembalikan true sekali per sesi tab browser per kode agen.
 */
export function markReferralClickedInSession(code: string): boolean {
  if (typeof window === "undefined" || typeof window.sessionStorage === "undefined") {
    return false;
  }
  const normalized = normalizeReferralCode(code);
  if (!normalized) return false;
  const key = `${SESSION_CLICKED_PREFIX}${normalized}`;
  try {
    if (window.sessionStorage.getItem(key) === "1") {
      return false;
    }
    window.sessionStorage.setItem(key, "1");
    return true;
  } catch {
    return false;
  }
}

export function generateBookingCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `MK-2027-${randomDigits}`;
}

export function saveAgentSession(session: StoredAgentSession): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      AGENT_SESSION_STORAGE_KEY,
      JSON.stringify(session)
    );
  } catch {
    // noop
  }
}

export function getAgentSession(): StoredAgentSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(AGENT_SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAgentSession;
  } catch {
    return null;
  }
}

export function clearAgentSession(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(AGENT_SESSION_STORAGE_KEY);
  } catch {
    // noop
  }
}
