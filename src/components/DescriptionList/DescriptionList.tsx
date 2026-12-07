import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/cx";
import { Skeleton } from "../Skeleton";
import { loadingText, type LoadingLabels } from "../Skeleton/loadingLabels";
import styles from "./DescriptionList.module.css";

export interface DescriptionListItem {
  /** Nombre del dato. */
  label: ReactNode;
  /** Valor del dato. `null`, `undefined` o `""` se muestran como `emptyValue`. */
  value: ReactNode;
  /** Columnas que ocupa el elemento. Se limita al número de columnas de la lista en cada breakpoint. */
  span?: number;
}

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement> {
  /** Pares de nombre y valor. */
  items: DescriptionListItem[];
  /**
   * Número de columnas, de 1 a 4. Por defecto: 2. En móvil siempre es 1; en tablet
   * nunca supera 2; en escritorio es el número indicado.
   */
  columns?: 1 | 2 | 3 | 4;
  /** Disposición de cada par. Por defecto: "vertical" (nombre sobre valor). En móvil, "horizontal" se apila. */
  orientation?: "vertical" | "horizontal";
  /** Texto para valores vacíos. Por defecto: "—". */
  emptyValue?: ReactNode;
  /** Muestra la lista en carga. */
  loading?: boolean;
  /** Cuántos pares mostrar al cargar. */
  loadingItems?: number;
  /** Texto para lectores de pantalla mientras carga. */
  labels?: Partial<LoadingLabels>;
}

function isEmptyValue(value: ReactNode): boolean {
  return value === null || value === undefined || value === "";
}

/** Barra de una línea de texto. */
function LoadingBar({ width }: { width: string }) {
  return (
    <span className={styles.loadingLine}>
      {"\u200b"}
      <Skeleton width={width} height="1lh" style={{ position: "absolute", top: 0, left: 0 }} />
    </span>
  );
}

/** Lista de datos clave-valor con `dl`, `dt` y `dd`. */
export function DescriptionList({
  items,
  columns = 2,
  orientation = "vertical",
  emptyValue = "—",
  loading = false,
  loadingItems,
  labels,
  className,
  style,
  ...props
}: DescriptionListProps) {
  const tabletColumns = Math.min(columns, 2);
  const listVars = {
    "--ui-dl-cols-tablet": String(tabletColumns),
    "--ui-dl-cols-desktop": String(columns),
    ...style,
  } as CSSProperties;

  if (loading) {
    const total = loadingItems ?? (items.length > 0 ? items.length : 4);
    return (
      <>
        <span role="status" className="ui-sr-only">
          {loadingText(labels)}
        </span>
        <dl
          className={cx(styles.list, className)}
          data-orientation={orientation}
          style={listVars}
          aria-busy="true"
          aria-hidden="true"
          {...props}
        >
          {Array.from({ length: total }, (_, index) => {
            const item = items[index];
            const itemVars = item?.span
              ? ({
                  "--ui-dl-span-tablet": String(Math.min(item.span, tabletColumns)),
                  "--ui-dl-span-desktop": String(Math.min(item.span, columns)),
                } as CSSProperties)
              : undefined;
            return (
              <div key={index} className={styles.item} style={itemVars}>
                <dt className={styles.label}>{item ? item.label : <LoadingBar width="5rem" />}</dt>
                <dd className={styles.value}>
                  <LoadingBar width="8rem" />
                </dd>
              </div>
            );
          })}
        </dl>
      </>
    );
  }
  return (
    <dl
      className={cx(styles.list, className)}
      data-orientation={orientation}
      style={listVars}
      {...props}
    >
      {items.map((item, index) => {
        const itemVars = item.span
          ? ({
              "--ui-dl-span-tablet": String(Math.min(item.span, tabletColumns)),
              "--ui-dl-span-desktop": String(Math.min(item.span, columns)),
            } as CSSProperties)
          : undefined;
        return (
          <div key={index} className={styles.item} style={itemVars}>
            <dt className={styles.label}>{item.label}</dt>
            <dd className={styles.value}>
              {isEmptyValue(item.value) ? <span className={styles.empty}>{emptyValue}</span> : item.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
