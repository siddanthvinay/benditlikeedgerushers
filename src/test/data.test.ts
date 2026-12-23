import { describe, expect, it } from "vitest";
import {
  filterEdges,
  formatPercent,
  formatPick,
  formatSplit,
  sortEdges,
  type Edge,
} from "@/lib/data";

const edge = (name: string, bend: number, pick: number | null, split: number | null): Edge => ({
  name,
  draft_year: 2024,
  pick,
  rushes: 100,
  bend,
  game_speed: 5.5,
  pressure_rate: 0.1,
  ten_yd_split: split,
  turning_part: 0,
  role: "Edge",
  low_volume: false,
});

const edges = [edge("Low", 1.4, 30, 1.7), edge("High", 2.6, null, null), edge("Mid", 2.0, 5, 1.6)];

describe("leaderboard rules", () => {
  it("shows a missing pick as Undrafted", () => {
    expect(formatPick(null)).toBe("Undrafted");
    expect(formatPick(15.0)).toBe("15");
  });

  it("shows a missing 10-yard split as a dash", () => {
    expect(formatSplit(null)).toBe("–");
    expect(formatSplit(1.6)).toBe("1.60");
  });

  it("shows pressure rate as a percent", () => {
    expect(formatPercent(0.132)).toBe("13.2%");
  });

  it("sorts by bend, highest first", () => {
    expect(sortEdges(edges, "bend", "desc").map((e) => e.name)).toEqual(["High", "Mid", "Low"]);
  });

  it("keeps missing values at the bottom in both directions", () => {
    expect(sortEdges(edges, "pick", "asc").map((e) => e.name)).toEqual(["Mid", "Low", "High"]);
    expect(sortEdges(edges, "pick", "desc").map((e) => e.name)).toEqual(["Low", "Mid", "High"]);
  });

  it("searches by name, ignoring case", () => {
    expect(filterEdges(edges, "  hi ").map((e) => e.name)).toEqual(["High"]);
  });
});
