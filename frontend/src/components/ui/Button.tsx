import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: ReactNode;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  icon,
  fullWidth,
  children,
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${styles.button} ${styles[variant]} ${fullWidth ? styles.fullWidth : ""} ${
        className || ""
      }`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
