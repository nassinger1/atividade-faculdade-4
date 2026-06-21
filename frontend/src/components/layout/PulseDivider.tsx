import styles from "./PulseDivider.module.css";

const TILE_WIDTH = 600;
const TILE_HEIGHT = 28;
const BASELINE = 16;

/** Builds one seamless heartbeat (QRS-complex-like) waveform unit, repeated to fill the tile width. */
function buildHeartbeatPath(): string {
  const unit = 120;
  const points: Array<[number, number]> = [[0, BASELINE]];

  for (let x = 0; x < TILE_WIDTH; x += unit) {
    points.push([x + unit * 0.28, BASELINE]);
    points.push([x + unit * 0.36, BASELINE + 3]);
    points.push([x + unit * 0.42, BASELINE - 1]);
    points.push([x + unit * 0.46, BASELINE + 9]);
    points.push([x + unit * 0.5, BASELINE - 12]);
    points.push([x + unit * 0.54, BASELINE + 6]);
    points.push([x + unit * 0.62, BASELINE]);
    points.push([x + unit, BASELINE]);
  }

  return points.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`).join(" ");
}

const PATH_D = buildHeartbeatPath();

interface PulseDividerProps {
  tone?: "calm" | "critical";
}

export function PulseDivider({ tone = "calm" }: PulseDividerProps) {
  const tile = (key: string) => (
    <svg
      key={key}
      width={TILE_WIDTH}
      height={TILE_HEIGHT}
      viewBox={`0 0 ${TILE_WIDTH} ${TILE_HEIGHT}`}
      className={styles.tile}
      aria-hidden="true"
    >
      <path d={PATH_D} className={tone === "critical" ? styles.pathCritical : styles.pathCalm} />
    </svg>
  );

  return (
    <div className={`${styles.wrap} ${tone === "critical" ? styles.critical : ""}`}>
      <div className={styles.track}>
        {tile("a")}
        {tile("b")}
      </div>
    </div>
  );
}
