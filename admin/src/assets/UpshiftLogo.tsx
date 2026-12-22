const RIBBON =
  "M 18.8 4.0 L 40.0 4.0 L 27.9 35.0 C 26.2 39.6 28.4 44.0 33.8 44.0 L 47.6 44.0 C 54.0 44.0 58.6 41.2 61.2 36.2 L 71.8 11.4 C 74.0 6.5 78.2 4.0 84.2 4.0 L 146.5 4.0 C 160.2 4.0 168.4 13.4 166.0 26.2 C 163.5 39.8 153.2 49.8 139.2 50.0 L 116.5 50.0 L 125.4 36.6 L 132.8 36.2 C 138.8 35.8 143.0 31.2 143.0 25.8 C 143.0 21.4 139.8 19.0 134.8 19.0 L 93.4 19.0 C 91.6 19.0 90.4 20.0 89.6 21.8 L 81.8 41.4 C 77.6 51.8 68.4 59.0 54.6 59.0 L 24.4 59.0 C 9.8 59.0 1.6 49.6 5.2 36.8 Z";
const ARROW =
  "M 78.4 59.0 L 84.2 44.4 L 98.8 33.8 L 94.8 28.0 L 125.8 28.0 L 112.4 50.2 L 108.2 46.0 L 99.0 53.2 L 96.4 59.0 Z";

export function UpshiftLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
      <svg width={44} height={16} viewBox="0 0 170 63" fill="none" aria-hidden="true">
        <path d={RIBBON} fill="#315FEA" />
        <path d={ARROW} fill="#315FEA" />
      </svg>
      {!compact && (
        <span style={{ display: "inline-flex", alignItems: "baseline", gap: 6 }}>
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.02em",
              fontStyle: "italic",
              color: "#17191F",
            }}
          >
            UPSHIFT
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "#737782",
            }}
          >
            Admin
          </span>
        </span>
      )}
    </span>
  );
}
