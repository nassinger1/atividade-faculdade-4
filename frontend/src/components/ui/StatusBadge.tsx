import type { VitalStatus } from "../../lib/types";
import { STATUS_LABEL } from "../../lib/formatters";
import styles from "./StatusBadge.module.css";

interface StatusBadgeProps {
  status: VitalStatus;
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[status]} ${styles[size]}`}>
      <span className={styles.dot} />
      {STATUS_LABEL[status]}
    </span>
  );
}
