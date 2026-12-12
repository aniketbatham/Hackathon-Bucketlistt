import { AdventureSquad, INITIAL_SQUADS } from "@/data/adventures";

const SQUADS_KEY = "dropin_bucketlistt_squads_v1";
const JOINED_KEY = "dropin_bucketlistt_joined_v1";
const METRICS_KEY = "dropin_bucketlistt_metrics_v1";

export interface CampaignMetrics {
  sessions: number;
  squadsJoined: number;
  squadsCreated: number;
  shares: number;
  bucketlisttClicks: number;
}

const DEFAULT_METRICS: CampaignMetrics = {
  sessions: 0,
  squadsJoined: 0,
  squadsCreated: 0,
  shares: 0,
  bucketlisttClicks: 0,
};

export function loadSquads(): AdventureSquad[] {
  if (typeof window === "undefined") return INITIAL_SQUADS;
  try {
    const raw = localStorage.getItem(SQUADS_KEY);
    if (!raw) return INITIAL_SQUADS;
    const parsed = JSON.parse(raw) as AdventureSquad[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SQUADS;
  } catch {
    return INITIAL_SQUADS;
  }
}

export function saveSquads(squads: AdventureSquad[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SQUADS_KEY, JSON.stringify(squads));
  } catch {
    // ignore quota errors
  }
}

export function loadJoinedSquadIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(JOINED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveJoinedSquadIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(JOINED_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function loadMetrics(): CampaignMetrics {
  if (typeof window === "undefined") return DEFAULT_METRICS;
  try {
    const raw = localStorage.getItem(METRICS_KEY);
    return raw ? { ...DEFAULT_METRICS, ...JSON.parse(raw) } : DEFAULT_METRICS;
  } catch {
    return DEFAULT_METRICS;
  }
}

export function bumpMetric(key: keyof CampaignMetrics): CampaignMetrics {
  const current = loadMetrics();
  const updated = { ...current, [key]: (current[key] || 0) + 1 };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(METRICS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }
  return updated;
}
