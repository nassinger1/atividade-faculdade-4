import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { PulseDivider } from "./PulseDivider";
import { fetchDashboardSummary } from "../../lib/apiClient";
import styles from "./AppShell.module.css";

const POLL_INTERVAL_MS = 30000;

export function AppShell() {
  const [hasCritical, setHasCritical] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const { data } = await fetchDashboardSummary();
        if (!cancelled) setHasCritical(data.criticalCount > 0);
      } catch {
        // Silently ignore - this only drives a decorative status indicator.
      }
    }

    poll();
    const interval = setInterval(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className={styles.shell}>
      <Sidebar />
      <div className={styles.main}>
        <PulseDivider tone={hasCritical ? "critical" : "calm"} />
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
