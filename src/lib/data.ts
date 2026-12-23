import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

const edgeSchema = z.object({
  name: z.string(),
  draft_year: z.number().nullable(),
  pick: z.number().nullable(),
  rushes: z.number(),
  bend: z.number(),
  game_speed: z.number(),
  pressure_rate: z.number(),
  ten_yd_split: z.number().nullable(),
  /** Bend beyond what the edge's game speed predicts. */
  turning_part: z.number(),
  role: z.enum(["Edge", "Lines up inside"]),
  /** True when the edge has fewer than 75 rushes. */
  low_volume: z.boolean(),
});
export type Edge = z.infer<typeof edgeSchema>;

const rangeSchema = z.tuple([z.number(), z.number()]);

const keyResultsSchema = z.object({
  pressure_by_bend_group: z.array(z.number()),
  rushes: z.number(),
  rushes_scored_all_edges: z.number(),
  robustness: z.object({
    full_time_edges_only: z.object({
      edges: z.number(),
      bend_reliability: z.number(),
      bend_to_pressure_after_weight_and_slot: z.number(),
      bend_to_pressure_after_speed: z.number(),
      split_to_bend_after_weight_and_slot: z.number(),
      loo_r2_split_and_weight: z.number(),
    }),
    settings: z.object({
      same_order_as_main: rangeSchema,
      reliability: rangeSchema,
      bend_to_pressure_after_weight_and_slot: rangeSchema,
      split_to_bend_after_weight_and_slot: rangeSchema,
    }),
  }),
});
export type KeyResults = z.infer<typeof keyResultsSchema>;

const scorecardRowSchema = z.object({
  measure: z.string(),
  n: z.number(),
  raw: z.number().nullable(),
  weight: z.number().nullable(),
  weight_and_slot: z.number().nullable(),
  label: z.string(),
  pressure_weight_and_slot: z.number().nullable(),
  /** 90% interval for the after weight + draft slot value, as [low, high]. */
  interval: rangeSchema,
  survives_correction: z.boolean(),
});
export type ScorecardRow = z.infer<typeof scorecardRowSchema>;

async function fetchJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not load ${path}`);
  const body: unknown = await res.json();
  return schema.parse(body);
}

export const edgesQuery = queryOptions({
  queryKey: ["data", "edges"],
  queryFn: () => fetchJson("/data/edges.json", z.array(edgeSchema)),
  staleTime: Infinity,
});

export const keyResultsQuery = queryOptions({
  queryKey: ["data", "key_results"],
  queryFn: () => fetchJson("/data/key_results.json", keyResultsSchema),
  staleTime: Infinity,
});

export const scorecardQuery = queryOptions({
  queryKey: ["data", "scorecard"],
  queryFn: () => fetchJson("/data/scorecard.json", z.array(scorecardRowSchema)),
  staleTime: Infinity,
});

export const SORT_KEYS = [
  "name",
  "draft_year",
  "pick",
  "rushes",
  "bend",
  "turning_part",
  "game_speed",
  "pressure_rate",
  "ten_yd_split",
] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDir = "asc" | "desc";

export const DEFAULT_SORT: SortKey = "bend";
export const DEFAULT_DIR: SortDir = "desc";

export function isSortKey(value: unknown): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}

/** Sorts a copy of the list. Missing values always sit at the bottom. */
export function sortEdges(edges: readonly Edge[], key: SortKey, dir: SortDir): Edge[] {
  const sign = dir === "asc" ? 1 : -1;
  return edges.toSorted((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (av === null && bv === null) return 0;
    if (av === null) return 1;
    if (bv === null) return -1;
    if (typeof av === "string" || typeof bv === "string") {
      return sign * String(av).localeCompare(String(bv));
    }
    return sign * (av - bv);
  });
}

export function filterEdges(edges: readonly Edge[], query: string): Edge[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...edges];
  return edges.filter((edge) => edge.name.toLowerCase().includes(q));
}

export function formatPick(pick: number | null): string {
  return pick === null ? "Undrafted" : String(Math.round(pick));
}

export function formatSplit(split: number | null): string {
  return split === null ? "–" : split.toFixed(2);
}

export function formatPercent(rate: number, digits = 1): string {
  return `${(rate * 100).toFixed(digits)}%`;
}

export function formatCorrelation(value: number | null): string {
  if (value === null) return "–";
  const text = Math.abs(value).toFixed(2);
  return value < 0 && text !== "0.00" ? `−${text}` : text;
}

/** Two decimals with an explicit sign: "+0.33", "-0.45". */
export function formatSigned(value: number): string {
  const text = Math.abs(value).toFixed(2);
  if (text === "0.00") return text;
  return `${value < 0 ? "-" : "+"}${text}`;
}

/** A [low, high] interval as "0.31 to 0.72". */
export function formatInterval([low, high]: readonly [number, number]): string {
  return `${formatCorrelation(low)} to ${formatCorrelation(high)}`;
}

/** Where a value sits between the lowest (0) and highest (1) in the list. */
export function scalePosition(value: number, min: number, max: number): number {
  if (max <= min) return 0.5;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}
