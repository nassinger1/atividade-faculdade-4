import { NavLink } from "react-router-dom";
import { Activity, ClipboardPlus, HeartPulse, History, Users } from "lucide-react";
import styles from "./Sidebar.module.css";

const NAV_ITEMS = [
  { to: "/", label: "Painel", icon: Activity, end: true },
  { to: "/register", label: "Registrar sinais", icon: ClipboardPlus },
  { to: "/history", label: "Histórico", icon: History },
  { to: "/patients", label: "Pacientes", icon: Users },
];

export function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>
          <HeartPulse size={20} strokeWidth={2.25} />
        </span>
        <div className={styles.brandText}>
          <span className={styles.brandName}>VitalTrack</span>
          <span className={styles.brandSub}>Monitoramento de pacientes</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}
          >
            <Icon size={18} strokeWidth={2} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <span className={styles.footerLabel}>Consome</span>
        <span className={styles.footerValue}>Serviço de Pacientes (G1)</span>
        <span className={styles.footerLabel}>Fornece para</span>
        <span className={styles.footerValue}>Agendamentos (G4) &middot; Prontuário (G5)</span>
      </div>
    </aside>
  );
}
