import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  edgesQuery,
  filterEdges,
  formatPercent,
  formatPick,
  formatSigned,
  formatSplit,
  scalePosition,
  sortEdges,
  type SortDir,
  type SortKey,
} from "@/lib/data";

const COLUMNS: { key: SortKey; label: string; numeric: boolean }[] = [
  { key: "name", label: "Name", numeric: false },
  { key: "draft_year", label: "Draft Year", numeric: true },
  { key: "pick", label: "Pick", numeric: true },
  { key: "rushes", label: "Rushes", numeric: true },
  { key: "bend", label: "Bend (yd/s²)", numeric: true },
  { key: "turning_part", label: "Turning part", numeric: true },
  { key: "game_speed", label: "Game Speed (yd/s)", numeric: true },
  { key: "pressure_rate", label: "Pressure Rate", numeric: true },
  { key: "ten_yd_split", label: "10-yd Split", numeric: true },
];

type Props = {
  query: string;
  sort: SortKey;
  dir: SortDir;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: SortKey, dir: SortDir) => void;
};

function bendCellStyle(position: number) {
  const pct = Math.round(position * 100);
  return {
    backgroundColor: `color-mix(in oklab, var(--primary) ${pct}%, var(--blue-soft))`,
    color: position >= 0.5 ? "var(--primary-foreground)" : "var(--foreground)",
  };
}

const TAG_CLASSES = "inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium leading-4";

export function Leaderboard({ query, sort, dir, onQueryChange, onSortChange }: Props) {
  const { data, isPending, isError } = useQuery(edgesQuery);

  const bends = data?.map((edge) => edge.bend) ?? [];
  const minBend = Math.min(...bends);
  const maxBend = Math.max(...bends);
  const rows = data ? sortEdges(filterEdges(data, query), sort, dir) : [];
  // Rank by bend across all edges (1 = highest), independent of search and sort.
  const bendRank = new Map(sortEdges(data ?? [], "bend", "desc").map((edge, i) => [edge.name, i + 1]));
  const columnCount = COLUMNS.length + 1;

  const handleSort = (column: (typeof COLUMNS)[number]) => {
    if (column.key === sort) {
      onSortChange(sort, dir === "asc" ? "desc" : "asc");
    } else {
      onSortChange(column.key, column.numeric ? "desc" : "asc");
    }
  };

  return (
    <div className="rounded-2xl border bg-card shadow-card">
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search by name"
            aria-label="Search edge rushers by name"
            className="h-10 rounded-full pl-9"
          />
        </div>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {data ? `${rows.length} of ${data.length} edge rushers` : " "}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-sm">
          <thead>
            <tr className="border-b bg-muted/60 text-left">
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-right align-bottom font-semibold">
                <abbr title="Rank by bend" className="no-underline">
                  #
                </abbr>
              </th>
              {COLUMNS.map((column) => {
                const active = column.key === sort;
                const Icon = !active ? ArrowUpDown : dir === "asc" ? ArrowUp : ArrowDown;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
                    className={`p-0 align-bottom font-semibold ${column.numeric ? "text-right" : ""}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSort(column)}
                      className={`inline-flex w-full items-center gap-1.5 px-4 py-3 transition-colors hover:text-blue ${
                        column.numeric ? "justify-end text-right" : "text-left"
                      } ${active ? "text-blue" : "text-foreground"}`}
                    >
                      {column.label}
                      <Icon className={`size-3.5 shrink-0 ${active ? "" : "opacity-40"}`} aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((edge) => (
              <tr key={edge.name} className="border-b last:border-b-0 hover:bg-muted/40">
                <td className="px-4 py-2.5 text-right text-muted-foreground">{bendRank.get(edge.name)}</td>
                <th scope="row" className="min-w-44 px-4 py-2.5 text-left font-semibold">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="whitespace-nowrap">{edge.name}</span>
                    {edge.role === "Lines up inside" && (
                      <span className={`${TAG_CLASSES} bg-muted text-muted-foreground`}>Lines up inside</span>
                    )}
                    {edge.low_volume && (
                      <span className={`${TAG_CLASSES} text-muted-foreground ring-1 ring-border ring-inset`}>
                        Under 75 rushes
                      </span>
                    )}
                  </span>
                </th>
                <td className="px-4 py-2.5 text-right">{edge.draft_year ?? "–"}</td>
                <td className="px-4 py-2.5 text-right">{formatPick(edge.pick)}</td>
                <td className="px-4 py-2.5 text-right">{edge.rushes.toLocaleString("en-US")}</td>
                <td className="px-2 py-1.5 text-right">
                  <span
                    className="inline-block min-w-16 rounded-md px-2.5 py-1 font-semibold"
                    style={bendCellStyle(scalePosition(edge.bend, minBend, maxBend))}
                  >
                    {edge.bend.toFixed(2)}
                  </span>
                </td>
                <td
                  className={`px-4 py-2.5 text-right font-medium ${
                    edge.turning_part > 0 ? "text-blue" : edge.turning_part < 0 ? "text-orange" : ""
                  }`}
                >
                  {formatSigned(edge.turning_part)}
                </td>
                <td className="px-4 py-2.5 text-right">{edge.game_speed.toFixed(2)}</td>
                <td className="px-4 py-2.5 text-right">{formatPercent(edge.pressure_rate)}</td>
                <td className="px-4 py-2.5 text-right">{formatSplit(edge.ten_yd_split)}</td>
              </tr>
            ))}
            {isPending && (
              <tr>
                <td colSpan={columnCount} className="px-4 py-10 text-center text-muted-foreground">
                  Loading the leaderboard…
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={columnCount} className="px-4 py-10 text-center text-muted-foreground">
                  The leaderboard could not be loaded. Please refresh the page.
                </td>
              </tr>
            )}
            {data && rows.length === 0 && (
              <tr>
                <td colSpan={columnCount} className="px-4 py-10 text-center text-muted-foreground">
                  No edge rushers match “{query}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
