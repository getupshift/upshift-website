/** Zero-dependency lightweight SVG charts built specifically for 8GB RAM speed. */

export function BarLineChart({
  data,
  color = "#315FEA",
}: {
  data: Array<{ label: string; count: number }>;
  color?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);

  if (total === 0) {
    return (
      <div style={{ padding: "44px 16px", textAlign: "center", color: "var(--text-tertiary)", fontSize: 13 }}>
        No leads recorded in the last 6 months yet.
      </div>
    );
  }

  return (
    <div style={{ padding: "12px 20px 18px" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`, gap: 10, alignItems: "end", height: 170 }}>
        {data.map((item) => {
          const pct = Math.max(item.count > 0 ? 8 : 2, (item.count / max) * 100);
          return (
            <div key={item.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end", gap: 6 }}>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: item.count > 0 ? "var(--text)" : "var(--text-tertiary)" }}>
                {item.count}
              </span>
              <div
                title={`${item.label}: ${item.count}`}
                style={{
                  width: "100%",
                  maxWidth: 44,
                  height: `${pct}%`,
                  background: item.count > 0 ? color : "var(--surface-muted)",
                  borderRadius: "6px 6px 2px 2px",
                  transition: "height 240ms ease",
                }}
              />
              <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{item.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DualBarChart({
  data,
}: {
  data: Array<{ label: string; created: number; completed: number }>;
}) {
  const max = Math.max(1, ...data.flatMap((d) => [d.created, d.completed]));
  const total = data.reduce((sum, d) => sum + d.created + d.completed, 0);

  if (total === 0) {
    return (
      <div style={{ padding: "44px 16px", textAlign: "center", color: "var(--text-tertiary)", fontSize: 13 }}>
        No project activity recorded in the last 6 months yet.
      </div>
    );
  }

  return (
    <div style={{ padding: "12px 20px 18px" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`, gap: 10, alignItems: "end", height: 155 }}>
        {data.map((item) => {
          const cPct = Math.max(item.created > 0 ? 8 : 2, (item.created / max) * 100);
          const dPct = Math.max(item.completed > 0 ? 8 : 2, (item.completed / max) * 100);
          return (
            <div key={item.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", justifyContent: "flex-end", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: "100%", width: "100%", justifyContent: "center" }}>
                <div
                  title={`Created: ${item.created}`}
                  style={{ width: 14, height: `${cPct}%`, background: item.created > 0 ? "#315FEA" : "var(--surface-muted)", borderRadius: "4px 4px 2px 2px" }}
                />
                <div
                  title={`Completed: ${item.completed}`}
                  style={{ width: 14, height: `${dPct}%`, background: item.completed > 0 ? "#16865B" : "var(--surface-muted)", borderRadius: "4px 4px 2px 2px" }}
                />
              </div>
              <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{item.label}</span>
            </div>
          );
        })}
      </div>
      <div className="row" style={{ justifyContent: "center", marginTop: 10, gap: 16 }}>
        <span className="row muted" style={{ fontSize: 11.5 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: "#315FEA" }} /> Created
        </span>
        <span className="row muted" style={{ fontSize: 11.5 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: "#16865B" }} /> Completed
        </span>
      </div>
    </div>
  );
}

export function HorizontalDistribution({
  items,
  emptyText,
  barColor = "#315FEA",
}: {
  items: Array<{ label: string; count: number; color?: string }>;
  emptyText: string;
  barColor?: string;
}) {
  const total = items.reduce((s, i) => s + i.count, 0);
  if (total === 0) {
    return (
      <div style={{ padding: "36px 16px", textAlign: "center", color: "var(--text-tertiary)", fontSize: 13 }}>
        {emptyText}
      </div>
    );
  }
  return (
    <div className="stack" style={{ padding: "14px 20px 20px", gap: 10 }}>
      {items.map((item) => {
        const pct = Math.round((item.count / total) * 100);
        return (
          <div key={item.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div className="row-between" style={{ fontSize: 12.5 }}>
              <span style={{ fontWeight: 500, color: "var(--text)" }}>{item.label}</span>
              <span className="muted">
                {item.count} ({pct}%)
              </span>
            </div>
            <div className="progress" style={{ height: 7 }}>
              <span style={{ width: `${pct}%`, background: item.color ?? barColor }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
