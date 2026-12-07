import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import styles from "./Card.module.css";

export type CardVariant = "outlined" | "elevated" | "filled" | "gradient";
export type CardPadding = "none" | "sm" | "md" | "lg";
export type CardTone = "brand" | "primary" | "success" | "warning" | "danger";

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Estilo visual de la tarjeta. */
  variant?: CardVariant;
  /** Escala de relleno interno aplicado a secciones. Se ignora en `gradient` (usa `--ui-gradient-card-padding`). */
  padding?: CardPadding;
  tone?: CardTone;
  gradientColor?: string;
  /**
   * Cuando se establece, la tarjeta se renderiza como botón y se vuelve accesible por teclado.
   * Usar para tarjetas que navegan o desencadenan una acción.
   */
  onClick?: HTMLAttributes<HTMLDivElement>["onClick"];
}

export function Card({
  variant = "outlined",
  padding = "md",
  tone = "brand",
  gradientColor,
  onClick,
  className,
  style,
  children,
  ...props
}: CardProps) {
  const isClickable = Boolean(onClick);
  const isGradient = variant === "gradient";
  const hasCustomColor = isGradient && Boolean(gradientColor);
  const gradientStyle = hasCustomColor
    ? ({ "--card-gradient-base": gradientColor } as CSSProperties)
    : undefined;
  return (
    <div
      className={cx(
        styles.card,
        styles[variant],
        styles[`padding-${padding}`],
        isGradient && styles["ui-card-gradient"],
        isGradient && !hasCustomColor && styles[`ui-card-tone-${tone}`],
        isClickable && styles.clickable,
        className,
      )}
      style={gradientStyle ? { ...gradientStyle, ...style } : style}
      data-variant={variant}
      data-tone={isGradient ? (hasCustomColor ? "custom" : tone) : undefined}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                (e.currentTarget as HTMLElement).click();
              }
            }
          : undefined
      }
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardHeaderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Título principal. */
  title?: ReactNode;
  /** Texto secundario debajo del título. */
  subtitle?: ReactNode;
  /** Media inicial (icono, avatar). */
  media?: ReactNode;
  /** Acción final (botón, menú). */
  action?: ReactNode;
}

export function CardHeader({
  title,
  subtitle,
  media,
  action,
  className,
  children,
  ...props
}: CardHeaderProps) {
  return (
    <div className={cx(styles.header, className)} {...props}>
      {media && <div className={styles.media}>{media}</div>}
      <div className={styles.headerText}>
        {title && <h3 className={styles.title}>{title}</h3>}
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {children}
      </div>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

export function CardBody({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.body, className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx(styles.footer, className)} {...props}>
      {children}
    </div>
  );
}
