import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, AlertTriangle, ClipboardPlus, Clock, ShieldCheck, Users } from "lucide-react";
import { PageHeader } from "../../components/layout/PageHeader";
import { StatCard } from "../../components/ui/StatCard";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/States";
import { fetchDashboardSummary } from "../../lib/apiClient";
import type { DashboardSummary, VitalSign } from "../../lib/types";
import { formatRelative } from "../../lib/formatters";
import styles from "./Dashboard.module.css";

function ReadingRow({ record }: { record: VitalSign }) {
  return (
    <div className={styles.row}>
      <div className={styles.rowMain}>
        <span className={styles.rowPatient}>{record.patientName}</span>
        <span className={styles.rowMeta}>
          {record.systolicPressure}/{record.diastolicPressure} mmHg &middot; {record.temperature}
          &deg;C &middot; {record.heartRate} bpm
        </span>
      </div>
      <div className={styles.rowEnd}>
        <StatusBadge status={record.overallStatus} size="sm" />
        <span className={styles.rowTime}>{formatRelative(record.measuredAt)}</span>
      </div>
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchDashboardSummary()
      .then(({ data }) => {
        if (!cancelled) setSummary(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Não foi possível carregar o painel");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <PageHeader
        title="Painel"
        description="Visão geral em tempo real dos sinais vitais de cada paciente e dos alertas críticos ativos."
        action={
          <Button icon={<ClipboardPlus size={16} />} onClick={() => navigate("/register")}>
            Registrar sinais
          </Button>
        }
      />

      {loading && <LoadingState label="Carregando painel" />}
      {error && !loading && <ErrorState message={error} />}

      {summary && !loading && (
        <>
          <div className={styles.statsGrid}>
            <StatCard
              label="Pacientes monitorados"
              value={summary.totalPatientsMonitored}
              icon={<Users size={20} />}
            />
            <StatCard
              label="Total de medições"
              value={summary.totalMeasurements}
              icon={<Activity size={20} />}
            />
            <StatCard
              label="Alertas críticos"
              value={summary.criticalCount}
              icon={<AlertTriangle size={20} />}
              tone={summary.criticalCount > 0 ? "critical" : "default"}
            />
            <StatCard
              label="Leituras nas últimas 24h"
              value={summary.last24hCount}
              icon={<Clock size={20} />}
            />
          </div>

          <div className={styles.panelsGrid}>
            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Alertas críticos</h2>
              {summary.recentCritical.length === 0 ? (
                <EmptyState
                  icon={<ShieldCheck size={24} />}
                  title="Nenhum alerta crítico"
                  description="Todas as leituras recentes estão dentro da faixa normal ou de atenção."
                />
              ) : (
                <div className={styles.rowList}>
                  {summary.recentCritical.map((record) => (
                    <ReadingRow key={record.id} record={record} />
                  ))}
                </div>
              )}
            </section>

            <section className={styles.panel}>
              <h2 className={styles.panelTitle}>Atividade recente</h2>
              {summary.recentMeasurements.length === 0 ? (
                <EmptyState
                  icon={<Activity size={24} />}
                  title="Ainda não há medições"
                  description="Registre a primeira leitura de sinais vitais para ver a atividade aqui."
                  action={
                    <Button variant="secondary" onClick={() => navigate("/register")}>
                      Registrar sinais
                    </Button>
                  }
                />
              ) : (
                <div className={styles.rowList}>
                  {summary.recentMeasurements.map((record) => (
                    <ReadingRow key={record.id} record={record} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
