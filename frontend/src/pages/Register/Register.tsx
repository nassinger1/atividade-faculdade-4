import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, Thermometer, HeartPulse as HeartRateIcon, Gauge } from "lucide-react";
import { PageHeader } from "../../components/layout/PageHeader";
import { Button } from "../../components/ui/Button";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { ErrorState, LoadingState } from "../../components/ui/States";
import { createVitalSign, fetchPatients } from "../../lib/apiClient";
import { ApiError } from "../../lib/apiClient";
import type { Patient } from "../../lib/types";
import { previewVitalSigns } from "../../lib/vitalsClassifier";
import { calculateAge, localDateTimeToIso, nowForDateTimeInput } from "../../lib/formatters";
import styles from "./Register.module.css";

interface FormState {
  patientId: string;
  systolicPressure: string;
  diastolicPressure: string;
  temperature: string;
  heartRate: string;
  measuredAt: string;
  notes: string;
}

const INITIAL_FORM: FormState = {
  patientId: "",
  systolicPressure: "",
  diastolicPressure: "",
  temperature: "",
  heartRate: "",
  measuredAt: nowForDateTimeInput(),
  notes: "",
};

export function Register() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [patientsError, setPatientsError] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchPatients()
      .then(({ data }) => setPatients(data))
      .catch((err) => setPatientsError(err.message || "Não foi possível carregar os pacientes"))
      .finally(() => setPatientsLoading(false));
  }, []);

  const selectedPatient = patients.find((p) => p.id === form.patientId) || null;

  const preview = useMemo(() => {
    const systolic = Number(form.systolicPressure);
    const diastolic = Number(form.diastolicPressure);
    const temperature = Number(form.temperature);
    const heartRate = Number(form.heartRate);
    const ready =
      form.systolicPressure !== "" &&
      form.diastolicPressure !== "" &&
      form.temperature !== "" &&
      form.heartRate !== "" &&
      !Number.isNaN(systolic) &&
      !Number.isNaN(diastolic) &&
      !Number.isNaN(temperature) &&
      !Number.isNaN(heartRate);

    if (!ready) return null;
    return previewVitalSigns(systolic, diastolic, temperature, heartRate);
  }, [form.systolicPressure, form.diastolicPressure, form.temperature, form.heartRate]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSuccessMessage(null);
    setSubmitError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);
    setSuccessMessage(null);

    if (!form.patientId) {
      setSubmitError("Escolha um paciente antes de registrar uma medição.");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await createVitalSign({
        patientId: form.patientId,
        systolicPressure: Number(form.systolicPressure),
        diastolicPressure: Number(form.diastolicPressure),
        temperature: Number(form.temperature),
        heartRate: Number(form.heartRate),
        measuredAt: localDateTimeToIso(form.measuredAt),
        notes: form.notes || undefined,
      });

      setSuccessMessage(
        `Leitura salva para ${data.patientName} - status geral: ${data.overallStatus}.`
      );
      setForm({ ...INITIAL_FORM, measuredAt: nowForDateTimeInput() });
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Não foi possível salvar esta medição. Tente novamente.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const age = calculateAge(selectedPatient?.birthDate);

  return (
    <div>
      <PageHeader
        title="Registrar sinais vitais"
        description="Insira uma nova medição. O paciente é validado no Serviço de Pacientes antes de qualquer registro ser salvo."
      />

      <div className={styles.layout}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="patient">
              Paciente
            </label>
            {patientsLoading ? (
              <LoadingState label="Carregando pacientes" />
            ) : patientsError ? (
              <ErrorState message={patientsError} />
            ) : (
              <select
                id="patient"
                className={styles.select}
                value={form.patientId}
                onChange={(e) => update("patientId", e.target.value)}
              >
                <option value="">Selecione um paciente&hellip;</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id} disabled={!p.active}>
                    {p.name}
                    {!p.active ? " (inativo)" : ""}
                  </option>
                ))}
              </select>
            )}
            {selectedPatient && (
              <p className={styles.patientHint}>
                {selectedPatient.gender ? `${selectedPatient.gender}, ` : ""}
                {age !== null ? `${age} anos` : ""}
                {selectedPatient.primaryCondition ? ` · ${selectedPatient.primaryCondition}` : ""}
              </p>
            )}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="systolic">
                Pressão sistólica (mmHg)
              </label>
              <input
                id="systolic"
                type="number"
                className={styles.input}
                value={form.systolicPressure}
                onChange={(e) => update("systolicPressure", e.target.value)}
                min={1}
                max={300}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="diastolic">
                Pressão diastólica (mmHg)
              </label>
              <input
                id="diastolic"
                type="number"
                className={styles.input}
                value={form.diastolicPressure}
                onChange={(e) => update("diastolicPressure", e.target.value)}
                min={1}
                max={250}
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="temperature">
                Temperatura corporal (&deg;C)
              </label>
              <input
                id="temperature"
                type="number"
                step="0.1"
                className={styles.input}
                value={form.temperature}
                onChange={(e) => update("temperature", e.target.value)}
                min={25}
                max={45}
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="heartRate">
                Frequência cardíaca (bpm)
              </label>
              <input
                id="heartRate"
                type="number"
                className={styles.input}
                value={form.heartRate}
                onChange={(e) => update("heartRate", e.target.value)}
                min={1}
                max={300}
                required
              />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="measuredAt">
              Medido em
            </label>
            <input
              id="measuredAt"
              type="datetime-local"
              className={styles.input}
              value={form.measuredAt}
              onChange={(e) => update("measuredAt", e.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="notes">
              Observações (opcional)
            </label>
            <textarea
              id="notes"
              className={styles.textarea}
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              rows={3}
              placeholder="Algo que a equipe de cuidados deva saber sobre esta leitura"
            />
          </div>

          {submitError && <ErrorState message={submitError} />}
          {successMessage && (
            <div className={styles.success}>
              <CheckCircle2 size={16} />
              {successMessage}
            </div>
          )}

          <div className={styles.actions}>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Salvando..." : "Salvar medição"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate("/history")}>
              Ver histórico
            </Button>
          </div>
        </form>

        <aside className={styles.preview}>
          <h2 className={styles.previewTitle}>Análise de indicadores</h2>
          <p className={styles.previewSubtitle}>
            Atualiza enquanto você digita, antes de a leitura ser salva.
          </p>

          {!preview ? (
            <p className={styles.previewEmpty}>Preencha os quatro valores para ver uma prévia em tempo real.</p>
          ) : (
            <div className={styles.previewList}>
              <div className={styles.previewRow}>
                <span className={styles.previewLabel}>
                  <Gauge size={15} /> Pressão arterial
                </span>
                <StatusBadge status={preview.bloodPressureStatus} size="sm" />
              </div>
              <div className={styles.previewRow}>
                <span className={styles.previewLabel}>
                  <Thermometer size={15} /> Temperatura
                </span>
                <StatusBadge status={preview.temperatureStatus} size="sm" />
              </div>
              <div className={styles.previewRow}>
                <span className={styles.previewLabel}>
                  <HeartRateIcon size={15} /> Frequência cardíaca
                </span>
                <StatusBadge status={preview.heartRateStatus} size="sm" />
              </div>
              <div className={styles.previewDivider} />
              <div className={styles.previewRow}>
                <span className={styles.previewLabelStrong}>Geral</span>
                <StatusBadge status={preview.overallStatus} />
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
