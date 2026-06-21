import type { ReactNode } from "react";
import styles from "./States.module.css";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}>{icon}</div>
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description && <p className={styles.emptyDescription}>{description}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ label = "Carregando" }: { label?: string }) {
  return (
    <div className={styles.loading}>
      <span className={styles.spinner} />
      {label}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return <div className={styles.error}>{message}</div>;
}
