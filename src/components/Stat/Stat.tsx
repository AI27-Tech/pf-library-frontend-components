import { createContext, useContext } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { Card, CardBody } from "../Card";
import type { CardTone } from "../Card";
import { Skeleton } from "../Skeleton";
import { cx } from "../../utils/cx";
import styles from "./Stat.module.css";

export type TrendDirection = "up" | "down" | "flat";
export type StatVariant = "default" | "gradient";
/** Tamaño de la cifra en la variante `gradient`: `lg` 48 px, `md` 24 px. */
export type StatSize = "lg" | "md";

export interface StatTrend {
  /** Dirección del cambio. */
  direction: TrendDirection;
  /** Valor del cambio, por ejemplo "+12 %". */
  value: ReactNode;
}

export interface StatProps extends HTMLAttributes<HTMLDivElement> {
  /** Nombre de la métrica. */
  label: ReactNode;
  /** Valor principal. */
  value: ReactNode;
  /** Icono decorativo. En `default` va arriba a la derecha; en `gradient`, dentro de un círculo arriba a la izquierda. */
  icon?: ReactNode;
  /** Texto de apoyo bajo el valor. */
  helpText?: ReactNode;
  /** Tendencia del valor frente a un periodo anterior. Se ignora en `variant="gradient"`. */
  trend?: StatTrend;
  /** Invierte el significado de subir y bajar (por ejemplo, en un tiempo de respuesta). */
  invertTrend?: boolean;
  /** Muestra esqueletos en lugar del valor y la tendencia. */
  loading?: boolean;
  /** Presentación de la métrica. */
  variant?: StatVariant;
  /** Color predefinido del degradado. */
  tone?: CardTone;
  /** Color principal del degradado. */
  gradientColor?: string;
  /** Tamaño de la cifra. */
  size?: StatSize;
}

const TREND_TEXT: Record<TrendDirection, string> = {
  up: "Sube",
  down: "Baja",
  flat: "Sin cambio",
};

const TREND_ICON: Record<TrendDirection, typeof ArrowUp> = {
  up: ArrowUp,
  down: ArrowDown,
  flat: Minus,
};

/** Tono de color según el significado del cambio. Con `invertTrend`, subir es negativo. */
function trendTone(direction: TrendDirection, invertTrend: boolean): "positive" | "negative" | "neutral" {
  if (direction === "flat") return "neutral";
  const upIsGood = !invertTrend;
  const isGood = direction === "up" ? upIsGood : !upIsGood;
  return isGood ? "positive" : "negative";
}

/** Un número, o una cadena que solo lleva cifras, separadores y un signo o `%`. */
function isNumericValue(value: ReactNode): boolean {
  if (typeof value === "number") return true;
  return typeof value === "string" && /^[+-]?\d[\d.,\s]*%?$/.test(value.trim());
}

/** Hay algo que pintar (0 cuenta; null, undefined, false y "" no). */
function hasContent(node: ReactNode): boolean {
  return node !== null && node !== undefined && node !== false && node !== "";
}

/** Indica a `Stat` que su padre es un `StatGroup` (`dl`). */
const StatGroupContext = createContext(false);

function Definition({ className, children }: { className: string; children: ReactNode }) {
  const inGroup = useContext(StatGroupContext);
  return inGroup ? <>{children}</> : <dl className={className}>{children}</dl>;
}

/** Métrica con valor, tendencia y texto de apoyo, sobre `Card`. */
export function Stat({ variant = "default", tone, gradientColor, size, ...props }: StatProps) {
  if (variant === "gradient") {
    return <GradientStat tone={tone} gradientColor={gradientColor} size={size} {...props} />;
  }
  return <DefaultStat {...props} />;
}

type DefaultStatProps = Omit<StatProps, "variant" | "tone" | "gradientColor" | "size">;

function DefaultStat({
  label,
  value,
  icon,
  helpText,
  trend,
  invertTrend = false,
  loading = false,
  className,
  ...props
}: DefaultStatProps) {
  const TrendIcon = trend ? TREND_ICON[trend.direction] : null;

  return (
    <Card variant="outlined" className={cx(styles.stat, className)} aria-busy={loading || undefined} {...props}>
      <CardBody>
        <div className={styles.header}>
          <span className={styles.label}>{label}</span>
          {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
        </div>

        {loading ? (
          <div className={styles.loading}>
            <Skeleton variant="text" width="6rem" height="1.5rem" />
            <Skeleton variant="text" width="8rem" />
          </div>
        ) : (
          <>
            <span className={styles.value}>{value}</span>
            {trend && TrendIcon && (
              <span
                className={styles.trend}
                data-tone={trendTone(trend.direction, invertTrend)}
              >
                <TrendIcon aria-hidden="true" className={styles.trendIcon} />
                <span className="ui-sr-only">{TREND_TEXT[trend.direction]}</span>
                {trend.value}
              </span>
            )}
            {helpText && <span className={styles.help}>{helpText}</span>}
          </>
        )}
      </CardBody>
    </Card>
  );
}

type GradientStatProps = Omit<StatProps, "variant">;

function GradientStat({
  label,
  value,
  icon,
  helpText,
  trend,
  invertTrend,
  loading = false,
  tone,
  gradientColor,
  size,
  className,
  style,
  ...props
}: GradientStatProps) {
  void trend;
  void invertTrend;

  if (loading) {
    return (
      <div
        {...props}
        aria-busy="true"
        className={cx(styles["ui-stat-gradient-skeleton"], className)}
        style={style}
      >
        <Definition className={styles["ui-stat-gradient-list"]}>
          <dt className="ui-sr-only">{label}</dt>
          <dd className="ui-sr-only">Cargando</dd>
        </Definition>
        <Skeleton variant="rect" className={styles["ui-stat-gradient-skeleton-fill"]} />
      </div>
    );
  }

  const resolvedSize: StatSize = size ?? (isNumericValue(value) ? "lg" : "md");

  return (
    <Card
      {...props}
      variant="gradient"
      tone={tone}
      gradientColor={gradientColor}
      className={className}
      style={style}
    >
      <Definition className={styles["ui-stat-gradient-list"]}>
        <dt className={styles["ui-stat-gradient-heading"]}>
          {hasContent(icon) && (
            <span className={styles["ui-stat-gradient-icon"]} aria-hidden="true">
              {icon}
            </span>
          )}
          <span className={styles["ui-stat-gradient-title"]}>{label}</span>
        </dt>
        <dd className={styles["ui-stat-gradient-figure"]}>
          <span
            className={cx(
              styles["ui-stat-gradient-value"],
              styles[`ui-stat-gradient-value-${resolvedSize}`],
            )}
            data-size={resolvedSize}
          >
            {value}
          </span>
          {hasContent(helpText) && (
            <span className={styles["ui-stat-gradient-description"]}>{helpText}</span>
          )}
        </dd>
      </Definition>
    </Card>
  );
}

export interface StatGroupProps extends HTMLAttributes<HTMLDListElement> {
  /** Tarjetas `Stat`. */
  children?: ReactNode;
}

export function StatGroup({ className, children, ...props }: StatGroupProps) {
  return (
    <div className={styles["ui-stat-group"]}>
      <dl className={cx(styles["ui-stat-group-list"], className)} {...props}>
        <StatGroupContext.Provider value={true}>{children}</StatGroupContext.Provider>
      </dl>
    </div>
  );
}
