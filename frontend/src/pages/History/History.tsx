import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { History as HistoryIcon, Trash2 } from "lucide-react";
import { PageHeader } from "../../components/layout/PageHeader";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { Button } from "../../components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/States";
import { deleteVitalSign, fetchPatients, fetchVitalSigns } from "../../lib/apiClient";
import type { Patient, VitalSign } from "../../lib/types";
import { formatDateTime } from "../../lib/formatters";
import styles from "./History.module.css";

const PAGE_SIZE = 20;

export function History() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientId, setPatientId] = useState(searchParams.get("patientId") || "");
  const [criticalOnly, setCriticalOnly] = useState(false);

  const [records, setRecords] = useState<VitalSign[]>([]);
  const [count, setCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPatients()
      .then(({ data }) => setPatients(data))
      .catch(() => {
        /* the page still works without the patient name filter */
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchVitalSigns({
      patientId: patientId || undefined,
      critical: criticalOnly ? true : undefined,
      limit: PAGE_SIZE,
      offset: 0,
    })
      .then((res) => {
        if (cancelled) return;
        setRecords(res.data);
        setCount(res.count);
        setOffset(res.data.length);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Não foi possível carregar o histórico de medições");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [patientId, criticalOnly]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const res = await fetchVitalSigns({
        patientId: patientId || undefined,
        critical: criticalOnly ? true : undefined,
        limit: PAGE_SIZE,
        offset,
      });
      setRecords((prev) => [...prev, ...res.data]);
      setOffset(offset + res.data.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível carregar mais registros");
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Remover esta medição? Esta ação não pode ser desfeita.")) return;
    try {
      await deleteVitalSign(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      setCount((prev) => prev - 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível excluir este registro");
    }
  }

  return (
    <div>
      <PageHeader
        title="Histórico de medições"
        description="Todas as leituras registradas, com a opção de filtrar por paciente ou status crítico."
      />

      <div className={styles.filters}>
        <select
          className={styles.select}
          value={patientId}
          onChange={(e) => {
            const value = e.target.value;
            setPatientId(value);
            setSearchParams(value ? { patientId: value } : {});
          }}
        >
          <option value="">Todos os pacientes</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <label className={styles.toggle}>
          <input
            type="checkbox"
            checked={criticalOnly}
            onChange={(e) => setCriticalOnly(e.target.checked)}
          />
          Somente críticos
        </label>

        <span className={styles.count}>{count} registro{count === 1 ? "" : "s"}</span>
      </div>

      {loading && <LoadingState label="Carregando histórico" />}
      {error && <ErrorState message={error} />}

      {!loading && !error && records.length === 0 && (
        <EmptyState
          icon={<HistoryIcon size={24} />}
          title="Nenhuma medição encontrada"
          description="Tente outro paciente ou remova o filtro de somente críticos."
        />
      )}

      {!loading && records.length > 0 && (
        <>
          <div className={styles.table}>
            <div className={styles.tableHead}>
              <span>Paciente</span>
              <span>Pressão arterial</span>
              <span>Temperatura</span>
              <span>Frequência cardíaca</span>
              <span>Medido em</span>
              <span>Status</span>
              <span />
            </div>
            {records.map((record) => (
              <div
                key={record.id}
                className={`${styles.tableRow} ${record.isCritical ? styles.criticalRow : ""}`}
              >
                <span className={styles.patientCell}>{record.patientName}</span>
                <span className="tabular">
                  {record.systolicPressure}/{record.diastolicPressure} mmHg
                </span>
                <span className="tabular">{record.temperature}&deg;C</span>
                <span className="tabular">{record.heartRate} bpm</span>
                <span className={styles.dateCell}>{formatDateTime(record.measuredAt)}</span>
                <span title={record.alerts.map((a) => a.reason).filter(Boolean).join(", ") || undefined}>
                  <StatusBadge status={record.overallStatus} size="sm" />
                </span>
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => handleDelete(record.id)}
                  aria-label="Excluir medição"
                  title="Excluir medição"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          {records.length < count && (
            <div className={styles.loadMoreWrap}>
              <Button variant="secondary" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? "Carregando..." : "Carregar mais"}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
