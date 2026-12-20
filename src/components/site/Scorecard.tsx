import { useQuery } from "@tanstack/react-query";
import { formatCorrelation, scorecardQuery } from "@/lib/data";

const HEADERS = [
  "Measure",
  "n",
  "Raw",
  "After Weight",
  "After Weight + Draft Slot",
  "Label",
  "Pressure (after weight + slot)",
];

const BADGE_CLASSES: Record<string, string> = {
  Predictive: "bg-primary text-primary-foreground",
  Weak: "bg-blue-soft text-foreground ring-1 ring-blue/25",
  Ignorable: "bg-muted text-muted-foreground ring-1 ring-border",
};

function CorrelationCell({ value }: { value: number | null }) {
  const strength = value === null ? 0 : Math.min(Math.abs(value) / 0.7, 1);
  const pct = Math.round(8 + strength * 42);
  const tone = value === null || value === 0 ? null : value > 0 ? "var(--blue)" : "var(--orange)";
  return (
    <td className="px-2 py-1.5 text-right">
      <span
        className="inline-block min-w-14 rounded-md px-2.5 py-1 font-medium"
        style={tone ? { backgroundColor: `color-mix(in oklab, ${tone} ${pct}%, var(--card))` } : undefined}
      >
        {formatCorrelation(value)}
      </span>
    </td>
  );
}

export function Scorecard() {
  const { data, isPending, isError } = useQuery(scorecardQuery);

  return (
    <div className="overflow-x-auto rounded-2xl border bg-card shadow-card">
      <table className="w-full min-w-[820px] border-collapse text-sm">
        <thead>
          <tr className="border-b bg-muted/60">
            {HEADERS.map((header, index) => (
              <th
                key={header}
                scope="col"
                className={`px-4 py-3 font-semibold ${index === 0 || index === 5 ? "text-left" : "text-right"}`}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {data?.map((row) => (
            <tr key={row.measure} className="border-b last:border-b-0 hover:bg-muted/40">
              <th scope="row" className="whitespace-nowrap px-4 py-2.5 text-left font-semibold">
                {row.measure}
              </th>
              <td className="px-4 py-2.5 text-right">{row.n}</td>
              <CorrelationCell value={row.raw} />
              <CorrelationCell value={row.weight} />
              <CorrelationCell value={row.weight_and_slot} />
              <td className="px-4 py-2.5">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    BADGE_CLASSES[row.label] ?? "bg-muted text-muted-foreground"
                  }`}
                >
                  {row.label}
                </span>
              </td>
              <CorrelationCell value={row.pressure_weight_and_slot} />
            </tr>
          ))}
          {(isPending || isError) && (
            <tr>
              <td colSpan={HEADERS.length} className="px-4 py-10 text-center text-muted-foreground">
                {isError ? "The scorecard could not be loaded. Please refresh the page." : "Loading the scorecard…"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
