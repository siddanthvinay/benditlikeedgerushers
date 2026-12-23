import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Leaderboard } from "@/components/site/Leaderboard";
import { edgesQuery, type Edge, type SortDir, type SortKey } from "@/lib/data";

const edge = (name: string, bend: number, rushes: number): Edge => ({
  name,
  draft_year: 2024,
  pick: 10,
  rushes,
  bend,
  game_speed: 5.5,
  pressure_rate: 0.1,
  ten_yd_split: 1.6,
  turning_part: 0,
  role: "Edge",
  low_volume: false,
});

const EDGES = [edge("Low", 1.4, 300), edge("High", 2.6, 100), edge("Mid", 2.0, 200)];

function renderBoard(sort: SortKey, dir: SortDir, query = "") {
  const client = new QueryClient();
  client.setQueryData(edgesQuery.queryKey, EDGES);
  render(
    <QueryClientProvider client={client}>
      <Leaderboard query={query} sort={sort} dir={dir} onQueryChange={() => {}} onSortChange={() => {}} />
    </QueryClientProvider>,
  );
  return screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => {
      const [rank] = within(row).getAllByRole("cell");
      return `${rank?.textContent} ${within(row).getByRole("rowheader").textContent}`;
    });
}

describe("leaderboard rank column", () => {
  it("ranks by bend, highest first", () => {
    expect(renderBoard("bend", "desc")).toEqual(["1 High", "2 Mid", "3 Low"]);
  });

  it("keeps each edge's bend rank when sorted by another column", () => {
    expect(renderBoard("rushes", "desc")).toEqual(["3 Low", "2 Mid", "1 High"]);
  });

  it("keeps each edge's bend rank when filtered", () => {
    expect(renderBoard("bend", "desc", "low")).toEqual(["3 Low"]);
  });
});
