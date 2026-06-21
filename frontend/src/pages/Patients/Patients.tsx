import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Users } from "lucide-react";
import { PageHeader } from "../../components/layout/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "../../components/ui/States";
import { fetchPatients } from "../../lib/apiClient";
import type { Patient } from "../../lib/types";
import { calculateAge } from "../../lib/formatters";
import styles from "./Patients.module.css";

const GENDER_LABEL: Record<string, string> = {
  male: "masculino",
  female: "feminino",
  other: "outro",
};

export function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timeout = setTimeout(() => {
      fetchPatients(search || undefined)
        .then(({ data }) => {
          if (!cancelled) setError(null);
          if (!cancelled) setPatients(data);
        })
        .catch((err) => {
          if (!cancelled) setError(err.message || "Não foi possível carregar os pacientes do Serviço de Pacientes");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [search]);

  return (
    <div>
      <PageHeader
        title="Pacientes"
        description="Identidade e dados demográficos dos pacientes, consumidos em tempo real do Serviço de Pacientes (Grupo G1)."
      />

      <div className={styles.searchWrap}>
        <Search size={16} className={styles.searchIcon} />
        <input
          className={styles.searchInput}
          placeholder="Buscar por nome ou documento"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading && <LoadingState label="Carregando pacientes" />}
      {error && <ErrorState message={error} />}

      {!loading && !error && patients.length === 0 && (
        <EmptyState icon={<Users size={24} />} title="Nenhum paciente encontrado" />
      )}

      {!loading && patients.length > 0 && (
        <div className={styles.grid}>
          {patients.map((patient) => {
            const age = calculateAge(patient.birthDate);
            return (
              <button
                key={patient.id}
                className={styles.card}
                onClick={() => navigate(`/history?patientId=${patient.id}`)}
              >
                <div className={styles.cardTop}>
                  <span className={styles.name}>{patient.name}</span>
                  <span className={`${styles.statusPill} ${patient.active ? styles.activePill : styles.inactivePill}`}>
                    {patient.active ? "Ativo" : "Inativo"}
                  </span>
                </div>
                <div className={styles.meta}>
                  {patient.gender && <span>{GENDER_LABEL[patient.gender] || patient.gender}</span>}
                  {age !== null && <span>{age} anos</span>}
                  {patient.bloodType && <span>{patient.bloodType}</span>}
                </div>
                {patient.primaryCondition && (
                  <span className={styles.condition}>{patient.primaryCondition}</span>
                )}
                {patient.allergies && patient.allergies.length > 0 && (
                  <div className={styles.allergies}>
                    {patient.allergies.map((a) => (
                      <span key={a} className={styles.allergyTag}>
                        {a}
                      </span>
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
