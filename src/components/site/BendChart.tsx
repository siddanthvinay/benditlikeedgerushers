import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { formatPercent, keyResultsQuery } from "@/lib/data";

const GROUP_NAMES = ["Lowest", "Low", "Middle", "High", "Highest"];

export function BendChart() {
  const { data, isPending, isError } = useQuery(keyResultsQuery);

  if (isPending || isError) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
        {isError ? "The chart could not be loaded. Please refresh the page." : "Loading the chart…"}
      </div>
    );
  }

  const groups = data.pressure_by_bend_group.map((rate, index) => ({
    group: GROUP_NAMES[index] ?? `Group ${index + 1}`,
    rate,
  }));
  const last = Math.max(groups.length - 1, 1);

  return (
    <figure>
      <div className="h-72" role="img" aria-label={`Bar chart of pressure rate for five bend groups, lowest to highest: ${groups.map((g) => formatPercent(g.rate, 0)).join(", ")}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={groups} margin={{ top: 28, right: 8, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="group"
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              tick={{ fill: "var(--muted-foreground)", fontSize: 13 }}
            />
            <YAxis
              width={44}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              tickFormatter={(value: number) => formatPercent(value, 0)}
            />
            <Bar dataKey="rate" radius={[8, 8, 0, 0]} isAnimationActive={false}>
              {groups.map((entry, index) => (
                <Cell
                  key={entry.group}
                  style={{
                    fill: `color-mix(in oklab, var(--primary) ${Math.round((index / last) * 85)}%, var(--blue))`,
                  }}
                />
              ))}
              <LabelList
                dataKey="rate"
                position="top"
                formatter={(value: number) => formatPercent(value, 0)}
                style={{ fill: "var(--foreground)", fontSize: 13, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 text-center text-sm text-muted-foreground">
        I sorted the 43 edges into five groups by bend, about nine edges each. Edges in the lowest group got
        pressure on 9% of their rushes, while edges in the highest group had a 16% pressure rate.
      </figcaption>
    </figure>
  );
}
