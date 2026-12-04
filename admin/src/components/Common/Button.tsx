import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "outline";
  children: React.ReactNode;
}

const VARIANTS = {
  primary: "ws-btn-primary",
  secondary: "ws-btn-secondary",
  danger: "ws-btn-danger",
  ghost: "ws-btn-ghost",
  outline: "ws-btn-secondary",
};

export default function Button({
  variant = "primary",
  children,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button className={`ws-btn ${VARIANTS[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
