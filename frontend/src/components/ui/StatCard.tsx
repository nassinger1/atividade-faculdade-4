import type { ReactNode } from "react";
import styles from "./StatCard.module.css";

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  tone?: "default" | "critical";
  hint?: string;
}

export function StatCard({ label, value, icon, tone = "default", hint }: StatCardProps) {
  return (
    <div className={`${styles.card} ${tone === "critical" ? styles.critical : ""}`}>
      <div className={styles.iconWrap}>{icon}</div>
      <div className={styles.body}>
        <span className={styles.label}>{label}</span>
        <span className={`${styles.value} tabular`}>{value}</span>
        {hint && <span className={styles.hint}>{hint}</span>}
      </div>
    </div>
  );
}
